import { query, queryOne } from "../../database/pool.js";
import { cacheDel, cacheGet, cacheSet } from "../../common/utils/redis.js";
import { decryptSecret, encryptSecret } from "../../common/utils/crypto.js";

export type GatewayRow = {
  id: number;
  code: string;
  name: string;
  icon_url: string;
  is_active: boolean;
  priority: number;
  mode: string;
  api_base_url: string;
  legacy_url: string | null;
  callback_url: string;
  webhook_url: string;
  return_url: string;
  merchant_id: string;
  api_key_encrypted: string | null;
  secret_key_encrypted: string | null;
  webhook_secret_encrypted: string | null;
  allowed_ips: string[];
  config: Record<string, any>;
};

const ACTIVE_KEY = "gateways:active";
const ACTIVE_TTL = 60;

export function publicGateway(row: GatewayRow) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    icon_url: row.icon_url,
    priority: row.priority,
    mode: row.mode,
  };
}

export function adminGateway(row: GatewayRow) {
  const { api_key_encrypted, secret_key_encrypted, webhook_secret_encrypted, ...rest } =
    row;
  return {
    ...rest,
    has_api_key: Boolean(api_key_encrypted),
    has_secret_key: Boolean(secret_key_encrypted),
    has_webhook_secret: Boolean(webhook_secret_encrypted),
  };
}

export function gatewaySecrets(row: GatewayRow) {
  return {
    apiKey: row.api_key_encrypted ? decryptSecret(row.api_key_encrypted) : "",
    secretKey: row.secret_key_encrypted ? decryptSecret(row.secret_key_encrypted) : "",
    webhookSecret: row.webhook_secret_encrypted
      ? decryptSecret(row.webhook_secret_encrypted)
      : "",
  };
}

export async function activeGateways() {
  const cached = await cacheGet(ACTIVE_KEY);
  if (cached) return JSON.parse(cached) as ReturnType<typeof publicGateway>[];
  const rows = await query<GatewayRow>(
    `SELECT * FROM payment_gateways WHERE is_active = true ORDER BY priority ASC, id ASC`,
  );
  const mapped = rows.map(publicGateway);
  await cacheSet(ACTIVE_KEY, JSON.stringify(mapped), ACTIVE_TTL);
  return mapped;
}

export async function gatewayByCode(code: string): Promise<GatewayRow | null> {
  const key = `gateway:${code}`;
  const cached = await cacheGet(key);
  if (cached) return JSON.parse(cached) as GatewayRow;
  const row = await queryOne<GatewayRow>(
    "SELECT * FROM payment_gateways WHERE code = $1",
    [code],
  );
  if (row) await cacheSet(key, JSON.stringify(row), ACTIVE_TTL);
  return row;
}

export async function gatewayById(id: number): Promise<GatewayRow | null> {
  const key = `gateway:id:${id}`;
  const cached = await cacheGet(key);
  if (cached) return JSON.parse(cached) as GatewayRow;
  const row = await queryOne<GatewayRow>(
    "SELECT * FROM payment_gateways WHERE id = $1",
    [id],
  );
  if (row) await cacheSet(key, JSON.stringify(row), ACTIVE_TTL);
  return row;
}

export async function invalidateGatewayCache(code?: string, id?: number) {
  const keys = [ACTIVE_KEY];
  if (code) keys.push(`gateway:${code}`);
  if (id) keys.push(`gateway:id:${id}`);
  await cacheDel(...keys);
}

export type GatewayWrite = {
  code: string;
  name: string;
  icon_url?: string;
  is_active?: boolean;
  priority?: number;
  mode?: string;
  api_base_url: string;
  legacy_url?: string | null;
  callback_url: string;
  webhook_url: string;
  return_url: string;
  merchant_id: string;
  api_key?: string;
  secret_key?: string;
  webhook_secret?: string;
  allowed_ips?: string[];
  config?: Record<string, any>;
};

export async function createGateway(input: GatewayWrite) {
  return queryOne<GatewayRow>(
    `INSERT INTO payment_gateways
      (code, name, icon_url, is_active, priority, mode, api_base_url, legacy_url,
       callback_url, webhook_url, return_url, merchant_id, api_key_encrypted,
       secret_key_encrypted, webhook_secret_encrypted, allowed_ips, config)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
     RETURNING *`,
    [
      input.code.toUpperCase(),
      input.name,
      input.icon_url ?? "",
      input.is_active ?? true,
      input.priority ?? 100,
      input.mode ?? "SANDBOX",
      input.api_base_url,
      input.legacy_url ?? null,
      input.callback_url,
      input.webhook_url,
      input.return_url,
      input.merchant_id,
      input.api_key ? encryptSecret(input.api_key) : null,
      input.secret_key ? encryptSecret(input.secret_key) : null,
      input.webhook_secret ? encryptSecret(input.webhook_secret) : null,
      JSON.stringify(input.allowed_ips ?? []),
      JSON.stringify(input.config ?? {}),
    ],
  );
}

export async function updateGateway(id: number, patch: Record<string, any>) {
  const sets: string[] = [];
  const params: unknown[] = [];
  const push = (sql: string, value: unknown) => {
    params.push(value);
    sets.push(sql.replace("$?", `$${params.length}`));
  };
  for (const key of [
    "name",
    "icon_url",
    "is_active",
    "priority",
    "mode",
    "api_base_url",
    "legacy_url",
    "callback_url",
    "webhook_url",
    "return_url",
    "merchant_id",
  ] as const) {
    if (patch[key] !== undefined) push(`${key} = $?`, patch[key]);
  }
  if (patch.api_key !== undefined) push("api_key_encrypted = $?", encryptSecret(patch.api_key));
  if (patch.secret_key !== undefined)
    push("secret_key_encrypted = $?", encryptSecret(patch.secret_key));
  if (patch.webhook_secret !== undefined)
    push("webhook_secret_encrypted = $?", encryptSecret(patch.webhook_secret));
  if (patch.allowed_ips !== undefined)
    push("allowed_ips = $?", JSON.stringify(patch.allowed_ips));
  if (patch.config !== undefined) push("config = $?", JSON.stringify(patch.config));
  if (!sets.length) return null;
  params.push(id);
  return queryOne<GatewayRow>(
    `UPDATE payment_gateways SET ${sets.join(", ")}, updated_at = now()
     WHERE id = $${params.length} RETURNING *`,
    params,
  );
}
