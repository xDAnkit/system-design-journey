import pg from "pg";
import { env } from "../config/env.js";
import type { Db } from "../common/types.js";

// BIGINT ids and counts come back as JS numbers.
pg.types.setTypeParser(20, (value) => Number(value));

export const pool = new pg.Pool({ connectionString: env.databaseUrl, max: 10 });

export const rawDb: Db = {
  query: (text, params = []) => pool.query(text, params),
};

export async function query<T = any>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const result = await pool.query(text, params);
  return result.rows as T[];
}

export async function queryOne<T = any>(
  text: string,
  params: unknown[] = [],
): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

export async function tx<T>(fn: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
