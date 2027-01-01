import bcrypt from "bcrypt";
import { env } from "../../config/env.js";
import { pool, query, tx } from "../pool.js";
import { runMigrations } from "../migrate.js";
import { encryptSecret } from "../../common/utils/crypto.js";
import { computeBreakup } from "../../common/utils/breakup.js";

const PASSWORD = "Jaldi@123";
const BACKEND_URL = `http://127.0.0.1:${env.port}`;
const GATEWAY_URL = "http://127.0.0.1:8001";
const FRONTEND_URL = "http://127.0.0.1:5173";

type SeedItem = {
  product_name: string;
  quantity: number;
  price: number;
  delivery_charge: number;
  tax_amount: number;
};

const ORDERS: Array<{
  id: number;
  user_id: number;
  status: "PENDING" | "PAID";
  items: SeedItem[];
}> = [
  {
    id: 101,
    user_id: 2,
    status: "PENDING",
    items: [
      { product_name: "Jaldi Mart Basmati Rice 5kg", quantity: 1, price: 549, delivery_charge: 40, tax_amount: 27.45 },
      { product_name: "Amul Butter 500g", quantity: 2, price: 285, delivery_charge: 0, tax_amount: 28.5 },
    ],
  },
  {
    id: 102,
    user_id: 2,
    status: "PENDING",
    items: [
      { product_name: "Boat Rockerz 255 Neckband", quantity: 1, price: 1499, delivery_charge: 0, tax_amount: 74.95 },
    ],
  },
  {
    id: 103,
    user_id: 3,
    status: "PENDING",
    items: [
      { product_name: "Tata Tea Gold 1kg", quantity: 2, price: 610, delivery_charge: 30, tax_amount: 61 },
      { product_name: "Parle-G Biscuit Pack", quantity: 4, price: 45, delivery_charge: 0, tax_amount: 9 },
    ],
  },
  {
    id: 104,
    user_id: 2,
    status: "PENDING",
    items: [
      { product_name: "Noise ColorFit Smart Watch", quantity: 1, price: 2999, delivery_charge: 0, tax_amount: 149.95 },
    ],
  },
  {
    id: 105,
    user_id: 3,
    status: "PENDING",
    items: [
      { product_name: "Milton Thermosteel Flask 1L", quantity: 1, price: 899, delivery_charge: 35, tax_amount: 44.95 },
      { product_name: "Steel Lunch Box", quantity: 1, price: 349, delivery_charge: 0, tax_amount: 17.45 },
    ],
  },
  {
    id: 106,
    user_id: 2,
    status: "PAID",
    items: [
      { product_name: "Samsung Galaxy M14 5G", quantity: 1, price: 12999, delivery_charge: 0, tax_amount: 649.95 },
    ],
  },
  {
    id: 107,
    user_id: 3,
    status: "PAID",
    items: [
      { product_name: "Prestige Mixer Grinder 750W", quantity: 1, price: 2749, delivery_charge: 0, tax_amount: 137.45 },
    ],
  },
];

async function resetSchema() {
  await pool.query("DROP SCHEMA public CASCADE");
  await pool.query("CREATE SCHEMA public");
}

async function seed() {
  if (process.argv.includes("--reset")) {
    console.log("Resetting schema...");
    await resetSchema();
  }

  const applied = await runMigrations();
  if (applied.length) console.log(`Applied migrations: ${applied.join(", ")}`);

  const hash = await bcrypt.hash(PASSWORD, 10);

  await tx(async (client) => {
    // Users
    const users = [
      [1, "Jaldi Admin", "admin@jaldi.test", "9000000001", "ADMIN"],
      [2, "Jaldi User One", "user1@jaldi.test", "9000000002", "USER"],
      [3, "Jaldi User Two", "user2@jaldi.test", "9000000003", "USER"],
    ];
    for (const [id, name, email, phone, role] of users) {
      await client.query(
        `INSERT INTO users (id, name, email, phone, password_hash, role)
         VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT (email) DO UPDATE SET
           name = EXCLUDED.name, phone = EXCLUDED.phone,
           password_hash = EXCLUDED.password_hash, role = EXCLUDED.role,
           updated_at = now()`,
        [id, name, email, phone, hash, role],
      );
    }

    // Apps
    const apps = [
      [1, "ANDROID_APP", "Jaldi Android", "ANDROID", "2.0.0", "2.4.1"],
      [2, "IOS_APP", "Jaldi iOS", "IOS", "2.0.0", "2.4.0"],
      [3, "WEB", "Jaldi Web", "WEB", "1.0.0", "1.0.0"],
    ];
    for (const [id, code, name, platform, minV, latestV] of apps) {
      await client.query(
        `INSERT INTO apps (id, code, name, platform, min_supported_version, latest_version)
         VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT (code) DO UPDATE SET
           name = EXCLUDED.name, platform = EXCLUDED.platform,
           min_supported_version = EXCLUDED.min_supported_version,
           latest_version = EXCLUDED.latest_version, updated_at = now()`,
        [id, code, name, platform, minV, latestV],
      );
    }

    // Gateways
    const gateways = [
      {
        id: 1,
        code: "RAZORPAY",
        name: "Razorpay Sandbox",
        is_active: true,
        priority: 1,
        api_base_url: GATEWAY_URL,
        legacy_url: `${BACKEND_URL}/webhooks/legacy/RAZORPAY`,
        callback_url: `${FRONTEND_URL}/pay/return`,
        webhook_url: `${BACKEND_URL}/webhooks/RAZORPAY`,
        return_url: `${FRONTEND_URL}/pay/orders`,
        merchant_id: "jaldi_merchant",
        config: JSON.stringify({ legacy_enabled: true }),
        allowed_ips: JSON.stringify(["127.0.0.1", "::1"]),
      },
      {
        id: 2,
        code: "PHONEPE",
        name: "PhonePe Sandbox",
        is_active: false,
        priority: 2,
        api_base_url: GATEWAY_URL,
        legacy_url: null,
        callback_url: `${FRONTEND_URL}/pay/return`,
        webhook_url: `${BACKEND_URL}/webhooks/PHONEPE`,
        return_url: `${FRONTEND_URL}/pay/orders`,
        merchant_id: "jaldi_merchant",
        config: JSON.stringify({ legacy_enabled: false }),
        allowed_ips: JSON.stringify(["127.0.0.1", "::1"]),
      },
      {
        id: 3,
        code: "PAYTM",
        name: "Paytm Sandbox",
        is_active: false,
        priority: 3,
        api_base_url: GATEWAY_URL,
        legacy_url: null,
        callback_url: `${FRONTEND_URL}/pay/return`,
        webhook_url: `${BACKEND_URL}/webhooks/PAYTM`,
        return_url: `${FRONTEND_URL}/pay/orders`,
        merchant_id: "jaldi_merchant",
        config: JSON.stringify({ legacy_enabled: false }),
        allowed_ips: JSON.stringify(["127.0.0.1", "::1"]),
      },
    ];
    for (const g of gateways) {
      await client.query(
        `INSERT INTO payment_gateways
          (id, code, name, icon_url, is_active, priority, mode, api_base_url, legacy_url,
           callback_url, webhook_url, return_url, merchant_id, api_key_encrypted,
           secret_key_encrypted, webhook_secret_encrypted, allowed_ips, config)
         VALUES ($1,$2,$3,'',$4,$5,'SANDBOX',$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
         ON CONFLICT (code) DO UPDATE SET
           name = EXCLUDED.name, is_active = EXCLUDED.is_active, priority = EXCLUDED.priority,
           api_base_url = EXCLUDED.api_base_url, legacy_url = EXCLUDED.legacy_url,
           callback_url = EXCLUDED.callback_url, webhook_url = EXCLUDED.webhook_url,
           return_url = EXCLUDED.return_url, merchant_id = EXCLUDED.merchant_id,
           api_key_encrypted = EXCLUDED.api_key_encrypted,
           secret_key_encrypted = EXCLUDED.secret_key_encrypted,
           webhook_secret_encrypted = EXCLUDED.webhook_secret_encrypted,
           allowed_ips = EXCLUDED.allowed_ips, config = EXCLUDED.config, updated_at = now()`,
        [
          g.id, g.code, g.name, g.is_active, g.priority, g.api_base_url, g.legacy_url,
          g.callback_url, g.webhook_url, g.return_url, g.merchant_id,
          encryptSecret("jaldi_api_key"), encryptSecret("jaldi_secret_key"),
          encryptSecret("jaldi_webhook_secret"), g.allowed_ips, g.config,
        ],
      );
    }
  });

  // Orders, items, and paid history
  await tx(async (client) => {
    for (const order of ORDERS) {
      const breakup = computeBreakup(order.items);
      await client.query(
        `INSERT INTO orders (id, user_id, total_amount, currency, status)
         VALUES ($1,$2,$3,'INR',$4)
         ON CONFLICT (id) DO UPDATE SET
           user_id = EXCLUDED.user_id, total_amount = EXCLUDED.total_amount,
           status = EXCLUDED.status, updated_at = now()`,
        [order.id, order.user_id, breakup.total, order.status],
      );
      await client.query("DELETE FROM order_items WHERE order_id = $1", [order.id]);
      for (const item of order.items) {
        await client.query(
          `INSERT INTO order_items (order_id, product_name, quantity, price, delivery_charge, tax_amount)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [order.id, item.product_name, item.quantity, item.price, item.delivery_charge, item.tax_amount],
        );
      }
    }

    // Seed payment history for paid orders (ids 201 and 202)
    const paid = [
      { paymentId: 201, orderId: 106, appId: 1, version: "2.4.1", build: 241 },
      { paymentId: 202, orderId: 107, appId: 3, version: "1.0.0", build: 100 },
    ];
    for (const item of paid) {
      const orderRow = ORDERS.find((o) => o.id === item.orderId)!;
      const total = computeBreakup(orderRow.items).total;
      const gatewayPaymentId = `PAYSEED${item.paymentId}`;
      const gatewayOrderId = `ORDSEED${item.paymentId}`;
      const exists = await client.query("SELECT 1 FROM payments WHERE id = $1", [item.paymentId]);
      if (exists.rowCount) continue;
      await client.query(
        `INSERT INTO payments
          (id, order_id, user_id, gateway_id, app_id, app_version, build_number, amount,
           currency, payment_method, status, idempotency_key, gateway_order_id,
           gateway_payment_id, gateway_txn_id, checkout_url, return_url, metadata,
           ip_address, hostname, region, city, device_type)
         VALUES ($1,$2,$3,1,$4,$5,$6,$7,'INR','UPI','SUCCESS',$8,$9,$10,$11,$12,$13,$14,
                 '127.0.0.1','localhost','Local','Local',$15)`,
        [
          item.paymentId, item.orderId, orderRow.user_id, item.appId, item.version, item.build,
          total, `seed-paid-${item.orderId}`, gatewayOrderId, gatewayPaymentId,
          `TXNSEED${item.paymentId}`, `${GATEWAY_URL}/gateway/checkout/${gatewayOrderId}`,
          `${FRONTEND_URL}/pay/orders`, JSON.stringify({ seed: true }), "WEB",
        ],
      );
      await client.query(
        `INSERT INTO payment_attempts (payment_id, gateway_id, app_id, app_version, status, ip_address)
         VALUES ($1,1,$2,$3,'SUCCESS','127.0.0.1')`,
        [item.paymentId, item.appId, item.version],
      );
      const steps: Array<[string | null, string, string, string]> = [
        [null, "INITIATED", "SYSTEM", "Payment created"],
        ["INITIATED", "PENDING", "GATEWAY", "Sent to gateway"],
        ["PENDING", "SUCCESS", "WEBHOOK", "Gateway confirmed success"],
      ];
      for (const [oldStatus, newStatus, changedBy, reason] of steps) {
        await client.query(
          `INSERT INTO payment_status_history (payment_id, old_status, new_status, changed_by, reason)
           VALUES ($1,$2,$3,$4,$5)`,
          [item.paymentId, oldStatus, newStatus, changedBy, reason],
        );
      }
    }
  });

  // Fix sequences after fixed-id inserts
  const tables = ["users", "apps", "payment_gateways", "orders", "payments"];
  for (const table of tables) {
    await query(
      `SELECT setval(pg_get_serial_sequence('${table}', 'id'),
        GREATEST((SELECT coalesce(max(id), 1) FROM ${table}), 1), true)`,
    );
  }

  console.log("\nSeed complete");
  console.log("Logins (password for all: " + PASSWORD + ")");
  console.log("  admin@jaldi.test  ADMIN");
  console.log("  user1@jaldi.test  USER");
  console.log("  user2@jaldi.test  USER");
  console.log("Orders");
  console.log("  PENDING: 101, 102, 104 (user1) | 103, 105 (user2)");
  console.log("  PAID:    106 (user1) | 107 (user2)");
  console.log("URLs");
  console.log(`  Frontend:  ${FRONTEND_URL}/pay/login`);
  console.log(`  Backend:   ${BACKEND_URL}`);
  console.log(`  Gateway:   ${GATEWAY_URL}`);
  console.log("Ports: frontend 5173, backend 7001, gateway 8001");
}

seed()
  .then(() => pool.end())
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
