import { createClient } from "redis";
import { env } from "../../config/env.js";

let client: any = null;
let isUp = false;

export const PREFIX = "jaldi:";

export async function connectRedis(): Promise<void> {
  if (client) return;
  const next = createClient({ url: env.redisUrl });
  next.on("error", () => {
    isUp = false;
  });
  try {
    await next.connect();
    client = next;
    isUp = true;
  } catch {
    isUp = false;
  }
}

export async function closeRedis(): Promise<void> {
  if (client && isUp) {
    try {
      await client.quit();
    } catch {
      // ignore close errors
    }
  }
  client = null;
  isUp = false;
}

export async function redis(): Promise<any> {
  if (!client) await connectRedis();
  return isUp ? client : null;
}

export async function cacheGet(key: string): Promise<string | null> {
  const c = await redis();
  if (!c) return null;
  try {
    return await c.get(PREFIX + key);
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, value: string, ttlSec: number): Promise<void> {
  const c = await redis();
  if (!c) return;
  try {
    await c.set(PREFIX + key, value, { EX: ttlSec });
  } catch {
    // cache is best effort
  }
}

export async function cacheDel(...keys: string[]): Promise<void> {
  const c = await redis();
  if (!c) return;
  try {
    await c.del(keys.map((key) => PREFIX + key));
  } catch {
    // cache is best effort
  }
}

/** SET NX with expiry. True when the lock is acquired. */
export async function acquireLock(key: string, ttlSec: number): Promise<boolean> {
  const c = await redis();
  if (!c) return true;
  try {
    const result = await c.set(PREFIX + key, "1", { NX: true, EX: ttlSec });
    return result === "OK";
  } catch {
    return true;
  }
}

export async function releaseLock(key: string): Promise<void> {
  await cacheDel(key);
}

/** SET NX helper. True when the key was new. */
export async function setIfAbsent(key: string, value: string, ttlSec: number): Promise<boolean> {
  const c = await redis();
  if (!c) return true;
  try {
    const result = await c.set(PREFIX + key, value, { NX: true, EX: ttlSec });
    return result === "OK";
  } catch {
    return true;
  }
}
