import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { ok, parse, pageParams, listMeta } from "../../common/response.js";
import { requireAdmin } from "../../common/middleware/auth.js";
import { notFound } from "../../common/errors.js";
import { query, queryOne, rawDb } from "../../database/pool.js";
import { logAudit } from "../audit-logs/audit-logs.service.js";

const createSchema = z.object({
  code: z.string().min(2),
  name: z.string().min(2),
  platform: z.enum(["ANDROID", "IOS", "WEB", "POS"]),
  is_active: z.boolean().optional(),
  min_supported_version: z.string().min(1),
  latest_version: z.string().min(1),
});

const patchSchema = z.object({
  name: z.string().min(2).optional(),
  is_active: z.boolean().optional(),
  min_supported_version: z.string().min(1).optional(),
  latest_version: z.string().min(1).optional(),
});

export async function appsRoutes(app: FastifyInstance) {
  app.get("/admin/apps", { preHandler: requireAdmin }, async (req, reply) => {
    const qp = req.query as Record<string, any>;
    const { page, limit, offset } = pageParams(qp);
    const params: unknown[] = [];
    const where: string[] = [];
    if (qp.q) {
      params.push(`%${qp.q}%`);
      where.push(`(code ILIKE $${params.length} OR name ILIKE $${params.length})`);
    }
    if (qp.is_active !== undefined) {
      params.push(qp.is_active === "true" || qp.is_active === true);
      where.push(`is_active = $${params.length}`);
    }
    const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const total = await query(
      `SELECT count(*)::int AS total FROM apps ${clause}`,
      params,
    );
    const rows = await query(
      `SELECT id, code, name, platform, is_active, min_supported_version, latest_version, created_at, updated_at
       FROM apps ${clause}
       ORDER BY id LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
    );
    return ok(req, reply, rows, listMeta(page, limit, total[0].total));
  });

  app.post("/admin/apps", { preHandler: requireAdmin }, async (req, reply) => {
    const body = parse(createSchema, req.body);
    const row = await queryOne(
      `INSERT INTO apps (code, name, platform, is_active, min_supported_version, latest_version)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [
        body.code.toUpperCase(),
        body.name,
        body.platform,
        body.is_active ?? true,
        body.min_supported_version,
        body.latest_version,
      ],
    );
    await logAudit({
      actor: `ADMIN:${req.user!.id}`,
      action: "APP_CREATED",
      entity: "apps",
      entityId: row.id,
      sourceIp: req.ip,
      newValue: row,
    });
    return ok(req, reply, row, undefined, 201);
  });

  app.patch(
    "/admin/apps/:id",
    { preHandler: requireAdmin },
    async (req, reply) => {
      const id = Number((req.params as any).id);
      const body = parse(patchSchema, req.body);
      const old = await queryOne("SELECT * FROM apps WHERE id = $1", [id]);
      if (!old) throw notFound("App");
      const sets: string[] = [];
      const params: unknown[] = [];
      for (const key of [
        "name",
        "is_active",
        "min_supported_version",
        "latest_version",
      ] as const) {
        if (body[key] !== undefined) {
          params.push(body[key]);
          sets.push(`${key} = $${params.length}`);
        }
      }
      if (!sets.length) return ok(req, reply, old);
      params.push(id);
      const updated = await queryOne(
        `UPDATE apps SET ${sets.join(", ")}, updated_at = now() WHERE id = $${params.length} RETURNING *`,
        params,
      );
      await logAudit({
        actor: `ADMIN:${req.user!.id}`,
        action: "APP_UPDATED",
        entity: "apps",
        entityId: id,
        sourceIp: req.ip,
        oldValue: old,
        newValue: updated,
      });
      return ok(req, reply, updated);
    },
  );
}
