import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { ok, parse, pageParams, listMeta } from "../../common/response.js";
import { requireAuth } from "../../common/middleware/auth.js";
import { AppError, forbidden, notFound } from "../../common/errors.js";
import { query, queryOne, tx } from "../../database/pool.js";
import { computeBreakup } from "../../common/utils/breakup.js";
import { logRequestActivity } from "../activity-logs/activity-logs.service.js";

const itemSchema = z.object({
  product_name: z.string().min(1),
  quantity: z.number().int().positive(),
  price: z.number().nonnegative(),
  delivery_charge: z.number().nonnegative().optional(),
  tax_amount: z.number().nonnegative().optional(),
});
const createSchema = z.object({ items: z.array(itemSchema).min(1) });

type OrderRow = {
  id: number;
  user_id: number;
  total_amount: string;
  currency: string;
  status: string;
  created_at: string;
  updated_at: string;
};

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function loadOrder(id: number, user: { id: number; role: string }) {
  const order = await queryOne<OrderRow>("SELECT * FROM orders WHERE id = $1", [id]);
  if (!order) throw notFound("Order");
  if (user.role !== "ADMIN" && order.user_id !== user.id) {
    throw forbidden("Order belongs to another user");
  }
  const items = await query(
    `SELECT id, product_name, quantity, price, delivery_charge, tax_amount
     FROM order_items WHERE order_id = $1 ORDER BY id`,
    [id],
  );
  const latestPayment = await queryOne(
    `SELECT p.id, p.status, p.amount::float8 AS amount, p.payment_method,
            p.failure_code, p.failure_reason, p.created_at,
            g.code AS gateway_code, g.name AS gateway_name
     FROM payments p JOIN payment_gateways g ON g.id = p.gateway_id
     WHERE p.order_id = $1 ORDER BY p.id DESC LIMIT 1`,
    [id],
  );
  return { ...order, total_amount: Number(order.total_amount), items, latest_payment: latestPayment };
}

export async function ordersRoutes(app: FastifyInstance) {
  app.post("/orders", { preHandler: requireAuth }, async (req, reply) => {
    const body = parse(createSchema, req.body);
    const breakup = computeBreakup(
      body.items.map((item) => ({
        price: item.price,
        quantity: item.quantity,
        delivery_charge: item.delivery_charge ?? 0,
        tax_amount: item.tax_amount ?? 0,
      })),
    );
    const orderId = await tx(async (client) => {
      const order = (
        await client.query(
          `INSERT INTO orders (user_id, total_amount, currency, status)
           VALUES ($1,$2,'INR','PENDING') RETURNING id`,
          [req.user!.id, breakup.total],
        )
      ).rows[0];
      for (const item of body.items) {
        await client.query(
          `INSERT INTO order_items (order_id, product_name, quantity, price, delivery_charge, tax_amount)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [
            order.id,
            item.product_name,
            item.quantity,
            item.price,
            item.delivery_charge ?? 0,
            item.tax_amount ?? 0,
          ],
        );
      }
      return order.id as number;
    });
    const detail = await loadOrder(orderId, req.user!);
    return ok(req, reply, detail, undefined, 201);
  });

  app.get("/orders", { preHandler: requireAuth }, async (req, reply) => {
    const qp = req.query as Record<string, any>;
    const { page, limit, offset } = pageParams(qp);
    const params: unknown[] = [];
    const where: string[] = [];
    if (req.user!.role !== "ADMIN") {
      params.push(req.user!.id);
      where.push(`o.user_id = $${params.length}`);
    }
    if (qp.status) {
      params.push(String(qp.status).toUpperCase());
      where.push(`o.status = $${params.length}`);
    }
    if (qp.q && /^\d+$/.test(String(qp.q))) {
      params.push(Number(qp.q));
      where.push(`o.id = $${params.length}`);
    }
    const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const total = await query(
      `SELECT count(*)::int AS total FROM orders o ${clause}`,
      params,
    );
    const rows = await query(
      `SELECT o.id, o.total_amount::float8 AS total_amount, o.currency, o.status,
              o.created_at,
              (SELECT count(*)::int FROM order_items i WHERE i.order_id = o.id) AS item_count,
              (SELECT i.product_name FROM order_items i WHERE i.order_id = o.id ORDER BY i.id LIMIT 1) AS first_item,
              (SELECT p.status FROM payments p WHERE p.order_id = o.id ORDER BY p.id DESC LIMIT 1) AS last_payment_status,
              (SELECT p.id FROM payments p WHERE p.order_id = o.id ORDER BY p.id DESC LIMIT 1) AS last_payment_id,
              (SELECT h.changed_by
                 FROM payment_status_history h
                 JOIN payments p ON p.id = h.payment_id
                WHERE p.order_id = o.id
                ORDER BY h.id DESC LIMIT 1) AS paid_via
       FROM orders o ${clause}
       ORDER BY o.created_at DESC, o.id DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
    );
    return ok(req, reply, rows, listMeta(page, limit, total[0].total));
  });

  app.get("/orders/:id", { preHandler: requireAuth }, async (req, reply) => {
    const id = Number((req.params as any).id);
    const detail = await loadOrder(id, req.user!);
    await logRequestActivity(req, {
      userId: req.user!.id,
      action: "ORDER_VIEW",
      ipAddress: req.ip,
      metadata: { order_id: id },
    });
    return ok(req, reply, detail);
  });

  app.get(
    "/orders/:id/history",
    { preHandler: requireAuth },
    async (req, reply) => {
      const id = Number((req.params as any).id);
      const order = await queryOne<OrderRow>("SELECT * FROM orders WHERE id = $1", [id]);
      if (!order) throw notFound("Order");
      if (req.user!.role !== "ADMIN" && order.user_id !== req.user!.id) {
        throw forbidden("Order belongs to another user");
      }
      const history = await query(
        `SELECT h.id, h.payment_id, h.old_status, h.new_status, h.changed_by,
                h.reason, h.created_at, p.payment_method, g.code AS gateway_code
         FROM payment_status_history h
         JOIN payments p ON p.id = h.payment_id
         JOIN payment_gateways g ON g.id = p.gateway_id
         WHERE p.order_id = $1
         ORDER BY h.id DESC`,
        [id],
      );
      const payments = await query(
        `SELECT p.id, p.status, p.amount::float8 AS amount, p.payment_method,
                p.created_at, p.failure_code, p.failure_reason,
                g.code AS gateway_code, g.name AS gateway_name
         FROM payments p JOIN payment_gateways g ON g.id = p.gateway_id
         WHERE p.order_id = $1 ORDER BY p.id DESC`,
        [id],
      );
      await logRequestActivity(req, {
        userId: req.user!.id,
        action: "HISTORY_VIEW",
        ipAddress: req.ip,
        metadata: { order_id: id },
      });
      return ok(req, reply, { order_id: id, status: order.status, payments, history });
    },
  );

  app.get("/orders/:id/receipt", { preHandler: requireAuth }, async (req, reply) => {
    const id = Number((req.params as any).id);
    const detail = await loadOrder(id, req.user!);
    if (detail.status !== "PAID") {
      throw new AppError(409, "ORDER_NOT_PAID", "Receipt is available only for paid orders");
    }
    const payment = await queryOne(
      `SELECT p.id, p.amount::float8 AS amount, p.payment_method, p.payment_method AS method,
              p.gateway_payment_id, p.gateway_txn_id, p.created_at,
              g.name AS gateway_name
       FROM payments p JOIN payment_gateways g ON g.id = p.gateway_id
       WHERE p.order_id = $1 AND p.status = 'SUCCESS' ORDER BY p.id DESC LIMIT 1`,
      [id],
    );
    const rows = detail.items
      .map(
        (item: any) =>
          `<tr><td>${escapeHtml(item.product_name)}</td><td>${item.quantity}</td><td>${Number(
            item.price,
          ).toFixed(2)}</td><td>${Number(item.delivery_charge).toFixed(2)}</td><td>${Number(
            item.tax_amount,
          ).toFixed(2)}</td></tr>`,
      )
      .join("");
    const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>Receipt order ${detail.id}</title>
<style>body{font-family:system-ui,sans-serif;max-width:720px;margin:32px auto;padding:0 16px;color:#111}
table{width:100%;border-collapse:collapse;margin:16px 0}th,td{border:1px solid #ddd;padding:6px 8px;text-align:left;font-size:14px}
h1{font-size:20px}.muted{color:#666;font-size:13px}</style></head>
<body><h1>Jaldi receipt</h1>
<p class="muted">Order #${detail.id} | ${escapeHtml(detail.currency)} ${Number(detail.total_amount).toFixed(2)} | Paid</p>
<table><thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Delivery</th><th>Tax</th></tr></thead><tbody>${rows}</tbody></table>
<p>Payment #${payment?.id ?? "-"} | ${escapeHtml(payment?.gateway_name ?? "")} | ${escapeHtml(
      payment?.payment_method ?? "",
    )} | Txn ${escapeHtml(payment?.gateway_txn_id ?? "-")}</p>
<p class="muted">Generated by Jaldi backend</p></body></html>`;
    return reply
      .header("content-type", "text/html; charset=utf-8")
      .header("content-disposition", `attachment; filename="receipt-${detail.id}.html"`)
      .send(html);
  });
}
