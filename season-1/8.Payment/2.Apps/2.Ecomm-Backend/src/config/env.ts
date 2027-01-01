const num = (value: string | undefined, fallback: number): number => {
  if (value === undefined || value === "") return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

/**
 * Env is read with safe local defaults, so the app runs with no .env file.
 * Real deployments override through process.env.
 */
export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: num(process.env.PORT, 7001),
  databaseUrl:
    process.env.DATABASE_URL ?? "postgres://127.0.0.1:5432/jaldi_payment",
  redisUrl: process.env.REDIS_URL ?? "redis://127.0.0.1:6379",
  accessSecret: process.env.JWT_ACCESS_SECRET ?? "jaldi_dev_access_secret",
  refreshSecret: process.env.JWT_REFRESH_SECRET ?? "jaldi_dev_refresh_secret",
  accessTtlSec: num(process.env.ACCESS_TOKEN_TTL_SEC, 900),
  refreshTtlSec: num(process.env.REFRESH_TOKEN_TTL_SEC, 7 * 86400),
  sessionTtlSec: num(process.env.SESSION_TTL_SEC, 900),
  encryptionKey:
    process.env.ENCRYPTION_KEY ?? "jaldi_dev_encryption_key_change_me",
  jobsEnabled: process.env.JOBS_ENABLED !== "false",
  inquiryBaseMs: num(process.env.INQUIRY_BASE_MS, 5000),
  inquiryMaxAttempts: num(process.env.INQUIRY_MAX_ATTEMPTS, 6),
  webhookRateLimit: num(process.env.WEBHOOK_RATE_LIMIT, 60),
};
