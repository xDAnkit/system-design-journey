import { PREFIX, redis } from "./redis.js";

const memory = new Map<string, { count: number; resetAt: number }>();

/**
 * Sliding window counter in Redis. Falls back to process memory when
 * Redis is down. Returns true when the request is allowed.
 */
export async function rateLimitAllowed(
  key: string,
  limit: number,
  windowSec: number,
): Promise<boolean> {
  const c = await redis();
  if (c) {
    try {
      const count = await c.incr(PREFIX + key);
      if (count === 1) await c.expire(PREFIX + key, windowSec);
      return count <= limit;
    } catch {
      // fall through to memory
    }
  }
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || entry.resetAt < now) {
    memory.set(key, { count: 1, resetAt: now + windowSec * 1000 });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}
