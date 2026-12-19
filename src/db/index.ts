import { Pool, neon } from "@neondatabase/serverless";
import { drizzle as drizzleHttp, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { drizzle as drizzleServerless } from "drizzle-orm/neon-serverless";
import { sql } from "drizzle-orm";
import * as schema from "./schema";

/**
 * Serverless Lakebase Postgres (Neon) Drizzle client.
 *
 * Why two transport modes (`neon-http` vs `neon-serverless` Pool):
 * - HTTP (`getDb()`): Single-round-trip fetch per query—fastest for catalog reads,
 *   SEO pages, and `/api/health` with zero cold-start WebSocket handshake.
 * - WebSocket Pool (`withTransaction()`): Required when multiple writes must
 *   succeed or roll back together atomically (e.g., creating an order + items,
 *   decrementing variant stock, and recording a webhook event).
 */

export type AppDb = NeonHttpDatabase<typeof schema>;

let httpDb: AppDb | null = null;

/**
 * Returns the lazily-initialized HTTP Drizzle client, or `null` when
 * `DATABASE_URL` is not configured yet (keeps `next build` safe in CI).
 */
export function getDb(): AppDb | null {
  if (httpDb) return httpDb;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;

  const client = neon(connectionString);
  httpDb = drizzleHttp(client, { schema });
  return httpDb;
}

/**
 * Executes an atomic Postgres transaction using Neon's WebSocket Pool driver,
 * closing the short-lived pool once the transaction finishes.
 */
export async function withTransaction<T>(
  fn: (tx: Parameters<Parameters<ReturnType<typeof drizzleServerless<typeof schema>>["transaction"]>[0]>[0]) => Promise<T>,
): Promise<T> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured");
  }

  const pool = new Pool({ connectionString });
  try {
    const db = drizzleServerless(pool, { schema });
    return await db.transaction(fn);
  } finally {
    await pool.end();
  }
}

/**
 * Lightweight Postgres health probe (`SELECT 1`) for `/api/health`.
 */
export async function pingDb(): Promise<{
  ok: boolean;
  latencyMs: number | null;
  configured: boolean;
}> {
  const db = getDb();
  if (!db) {
    return { ok: false, latencyMs: null, configured: false };
  }

  const startedAt = Date.now();
  try {
    await db.execute(sql`SELECT 1`);
    return {
      ok: true,
      latencyMs: Date.now() - startedAt,
      configured: true,
    };
  } catch {
    return { ok: false, latencyMs: null, configured: true };
  }
}
