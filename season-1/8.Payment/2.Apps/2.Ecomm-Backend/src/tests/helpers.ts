// Test env is set before any backend module is imported.
process.env.DATABASE_URL = "postgres://127.0.0.1:5432/jaldi_payment_test";
process.env.REDIS_URL = "redis://127.0.0.1:6379/1";
process.env.JOBS_ENABLED = "false";
process.env.INQUIRY_BASE_MS = "400";
process.env.INQUIRY_MAX_ATTEMPTS = "3";
process.env.SESSION_TTL_SEC = "900";
process.env.WEBHOOK_RATE_LIMIT = "60";

import { spawn, type ChildProcess } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "redis";

const here = path.dirname(fileURLToPath(import.meta.url));
const gatewayDir = path.resolve(here, "../../../3.Payment-Gateway-App");
const APP_BASE = "http://127.0.0.1:5173";

export const PASSWORD = "Jaldi@123";

export type TestContext = {
  app: any;
  backendUrl: string;
  gatewayUrl: string;
  gateway: ChildProcess;
  query: (text: string, params?: unknown[]) => Promise<any[]>;
  inquiryTick: () => Promise<number>;
  reconcileTick: () => Promise<number>;
  setSmsForceFail: (value: boolean) => void;
  retryFailedNotifications: () => Promise<number>;
  close: () => Promise<void>;
};

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : 0;
      server.close(() => resolve(port));
    });
  });
}

async function waitForUrl(url: string, timeoutMs = 8000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`Timeout waiting for ${url}`);
}

export async function waitFor<T>(
  check: () => Promise<T | null | undefined | false>,
  timeoutMs = 8000,
  intervalMs = 100,
): Promise<T> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const value = await check();
    if (value) return value;
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error("waitFor timeout");
}

const ORDERS: Array<{ id: number; user_id: number; items: Array<[string, number, number, number, number]> }> = [
  { id: 101, user_id: 2, items: [["Jaldi Mart Rice 5kg", 1, 549, 40, 27.45], ["Amul Butter 500g", 2, 285, 0, 28.5]] },
  { id: 102, user_id: 2, items: [["Boat Neckband", 1, 1499, 0, 74.95]] },
  { id: 103, user_id: 2, items: [["Tata Tea Gold 1kg", 2, 610, 30, 61]] },
  { id: 104, user_id: 2, items: [["Noise Smart Watch", 1, 2999, 0, 149.95]] },
  { id: 105, user_id: 3, items: [["Milton Flask 1L", 1, 899, 35, 44.95]] },
];

export async function startTestEnv(): Promise<TestContext> {
  const backendPort = await freePort();
  const gatewayPort = await freePort();
  const backendUrl = `http://127.0.0.1:${backendPort}`;
  const gatewayUrl = `http://127.0.0.1:${gatewayPort}`;

  // Clean Redis test db
  const redisClient = createClient({ url: process.env.REDIS_URL });
  await redisClient.connect();
  await redisClient.flushDb();
  await redisClient.quit();

  // Clean Postgres test db
  const pg = (await import("pg")).default;
  const admin = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await admin.connect();
  await admin.query("DROP SCHEMA public CASCADE");
  await admin.query("CREATE SCHEMA public");
  await admin.end();

  const { pool } = await import("../database/pool.js");
  const { runMigrations } = await import("../database/migrate.js");
  await runMigrations();

  // Gateway process
  const gateway = spawn(process.execPath, ["src/server.js"], {
    cwd: gatewayDir,
    env: {
      ...process.env,
      PORT: String(gatewayPort),
      BASE_URL: gatewayUrl,
      GATEWAY_DELAY_MS: "1200",
      REDIRECT_DELAY_MS: "1200",
      LATE_SUCCESS_MS: "800",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  gateway.stderr?.on("data", (chunk) => process.stderr.write(`[gateway] ${chunk}`));
  await waitForUrl(`${gatewayUrl}/health`);

  // Seed test rows
  const bcrypt = (await import("bcrypt")).default;
  const { encryptSecret } = await import("../common/utils/crypto.js");
  const hash = await bcrypt.hash(PASSWORD, 10);

  const users: Array<[number, string, string, string, string]> = [
    [1, "Jaldi Admin", "admin@jaldi.test", "9000000001", "ADMIN"],
    [2, "Jaldi User One", "user1@jaldi.test", "9000000002", "USER"],
    [3, "Jaldi User Two", "user2@jaldi.test", "9000000003", "USER"],
  ];
  for (const [id, name, email, phone, role] of users) {
    await pool.query(
      `INSERT INTO users (id, name, email, phone, password_hash, role)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [id, name, email, phone, hash, role],
    );
  }

  const apps: Array<[number, string, string, string, string, string]> = [
    [1, "ANDROID_APP", "Jaldi Android", "ANDROID", "2.0.0", "2.4.1"],
    [2, "IOS_APP", "Jaldi iOS", "IOS", "2.0.0", "2.4.0"],
    [3, "WEB", "Jaldi Web", "WEB", "1.0.0", "1.0.0"],
  ];
  for (const [id, code, name, platform, minV, latestV] of apps) {
    await pool.query(
      `INSERT INTO apps (id, code, name, platform, min_supported_version, latest_version)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [id, code, name, platform, minV, latestV],
    );
  }

  await pool.query(
    `INSERT INTO payment_gateways
      (id, code, name, icon_url, is_active, priority, mode, api_base_url, legacy_url,
       callback_url, webhook_url, return_url, merchant_id, api_key_encrypted,
       secret_key_encrypted, webhook_secret_encrypted, allowed_ips, config)
     VALUES (1,'RAZORPAY','Razorpay Sandbox','',true,1,'SANDBOX',$1,$2,$3,$4,$5,
             'jaldi_merchant',$6,$7,$8,$9,$10)`,
    [
      gatewayUrl,
      `${backendUrl}/webhooks/legacy/RAZORPAY`,
      `${APP_BASE}/pay/return`,
      `${backendUrl}/webhooks/RAZORPAY`,
      `${APP_BASE}/pay/orders`,
      encryptSecret("jaldi_api_key"),
      encryptSecret("jaldi_secret_key"),
      encryptSecret("jaldi_webhook_secret"),
      JSON.stringify(["127.0.0.1", "::1"]),
      JSON.stringify({ legacy_enabled: true }),
    ],
  );

  for (const order of ORDERS) {
    let totalPaise = 0;
    for (const item of order.items) {
      totalPaise += Math.round(item[2] * 100) * item[1] + Math.round(item[3] * 100) + Math.round(item[4] * 100);
    }
    const total = Number((totalPaise / 100).toFixed(2));
    await pool.query(
      `INSERT INTO orders (id, user_id, total_amount, currency, status) VALUES ($1,$2,$3,'INR','PENDING')`,
      [order.id, order.user_id, total],
    );
    for (const item of order.items) {
      await pool.query(
        `INSERT INTO order_items (order_id, product_name, quantity, price, delivery_charge, tax_amount)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [order.id, item[0], item[1], item[2], item[3], item[4]],
      );
    }
  }
  for (const table of ["users", "apps", "payment_gateways", "orders"]) {
    await pool.query(
      `SELECT setval(pg_get_serial_sequence('${table}', 'id'),
        GREATEST((SELECT coalesce(max(id), 1) FROM ${table}), 1), true)`,
    );
  }

  // Backend app
  const { buildApp } = await import("../app.js");
  const { connectRedis, closeRedis } = await import("../common/utils/redis.js");
  await connectRedis();
  const app = await buildApp();
  await app.listen({ port: backendPort, host: "127.0.0.1" });

  const jobs = await import("../jobs/jobs.js");
  const notifications = await import("../modules/notifications/notifications.service.js");

  return {
    app,
    backendUrl,
    gatewayUrl,
    gateway,
    query: async (text, params = []) => (await pool.query(text, params)).rows,
    inquiryTick: jobs.runInquiryTick,
    reconcileTick: jobs.runReconciliationTick,
    setSmsForceFail: notifications.setSmsForceFail,
    retryFailedNotifications: notifications.retryFailedNotifications,
    close: async () => {
      await app.close();
      gateway.kill("SIGTERM");
      await closeRedis();
      await pool.end();
    },
  };
}

export function headers(token?: string, extra: Record<string, string> = {}) {
  return {
    "x-app-code": "WEB",
    "x-app-version": "1.0.0",
    "x-build-number": "1",
    "x-device-id": "device_test_1",
    "x-platform": "WEB",
    ...(token ? { authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

export async function api(
  ctx: TestContext,
  method: "GET" | "POST" | "PATCH",
  url: string,
  opts: { token?: string; payload?: unknown; headers?: Record<string, string> } = {},
) {
  const response = await ctx.app.inject({
    method,
    url,
    headers: headers(opts.token, opts.headers),
    ...(opts.payload !== undefined ? { payload: opts.payload as any } : {}),
  });
  let body: any = null;
  try {
    body = response.json();
  } catch {
    body = null;
  }
  return { status: response.statusCode, body, raw: response };
}

export async function login(ctx: TestContext, email: string, password = PASSWORD) {
  const res = await api(ctx, "POST", "/auth/login", { payload: { email, password } });
  if (res.status !== 200) throw new Error(`login failed ${res.status}: ${JSON.stringify(res.body)}`);
  return res.body.data.access_token as string;
}

export async function createPayment(
  ctx: TestContext,
  token: string,
  orderId: number,
  idempotencyKey: string,
  extra: Record<string, unknown> = {},
) {
  return api(ctx, "POST", "/payments/create", {
    token,
    headers: { "idempotency-key": idempotencyKey },
    payload: {
      order_id: orderId,
      gateway_code: "RAZORPAY",
      payment_method: "UPI",
      return_url: `${APP_BASE}/pay/return`,
      metadata: { source: "CHECKOUT_PAGE", campaign: "TEST", latitude: 26.5, longitude: 78 },
      ...extra,
    },
  });
}

export async function gw(
  ctx: TestContext,
  method: "GET" | "POST",
  pathName: string,
  body?: unknown,
) {
  const res = await fetch(ctx.gatewayUrl + pathName, {
    method,
    headers: { "content-type": "application/json", accept: "application/json" },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  let parsed: any = null;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = text;
  }
  return { status: res.status, body: parsed };
}

export async function gwStartPayment(ctx: TestContext, gatewayOrderId: string) {
  const res = await gw(ctx, "POST", `/gateway/payments/${gatewayOrderId}/pay`, {
    method: "UPI",
    detail: "jaldi@upi",
  });
  if (res.status !== 201) throw new Error(`gw pay failed ${res.status}: ${JSON.stringify(res.body)}`);
  return res.body.paymentId as string;
}

export async function gwApprove(ctx: TestContext, paymentId: string, otp = "123456") {
  return gw(ctx, "POST", `/gateway/payments/${paymentId}/bank-approve`, { otp });
}

export async function gwReject(ctx: TestContext, paymentId: string) {
  return gw(ctx, "POST", `/gateway/payments/${paymentId}/bank-reject`);
}

export async function gwCancel(ctx: TestContext, paymentId: string) {
  return gw(ctx, "POST", `/gateway/payments/${paymentId}/cancel`);
}

export async function gwCase(ctx: TestContext, gatewayOrderId: string, caseNo: number) {
  return gw(ctx, "POST", `/gateway/admin/cases/${gatewayOrderId}/${caseNo}?json=1`);
}

export async function paymentStatus(ctx: TestContext, token: string, paymentId: number) {
  const res = await api(ctx, "GET", `/payments/${paymentId}/status`, { token });
  return res.body?.data;
}
