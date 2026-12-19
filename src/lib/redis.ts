import { Redis } from "@upstash/redis";

/**
 * Serverless Upstash Redis client & core caching/idempotency primitives.
 *
 * Why HTTP-based Redis (`@upstash/redis`) instead of TCP (`ioredis`):
 * - Serverless and Edge functions on Vercel spin up and freeze rapidly; TCP
 *   connections leak or hit connection limits under traffic spikes.
 * - Upstash speaks stateless HTTPS REST, so zero connection pooling is needed.
 */

let redisClient: Redis | null = null;

/**
 * Returns a lazily-initialized Upstash Redis singleton, or `null` when
 * `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` are not configured yet.
 * Lazy initialization prevents `next build` from crashing before env vars exist.
 */
export function getRedis(): Redis | null {
  if (redisClient) return redisClient;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  redisClient = Redis.fromEnv();
  return redisClient;
}

/**
 * Checks Redis health using lightweight `PING` (never `INFO` or `DBSIZE`, which
 * add unnecessary server overhead on frequent health checks).
 */
export async function pingRedis(): Promise<{
  ok: boolean;
  latencyMs: number | null;
  configured: boolean;
}> {
  const client = getRedis();
  if (!client) {
    return { ok: false, latencyMs: null, configured: false };
  }

  const startedAt = Date.now();
  try {
    const reply = await client.ping();
    return {
      ok: reply === "PONG",
      latencyMs: Date.now() - startedAt,
      configured: true,
    };
  } catch {
    return { ok: false, latencyMs: null, configured: true };
  }
}

/**
 * Adds +/- 10% random jitter to a cache TTL so thousands of keys written
 * together don't expire at the exact same second ("thundering herd" stampede).
 */
export function withTtlJitter(baseTtlSeconds: number): number {
  const jitterWindow = Math.max(1, Math.floor(baseTtlSeconds * 0.1));
  const offset = Math.floor(Math.random() * (jitterWindow * 2 + 1)) - jitterWindow;
  return Math.max(1, baseTtlSeconds + offset);
}

/**
 * Cache-aside helper for read-heavy endpoints (e.g., ComfyKlothes catalog &
 * collection pages) to reduce Neon Postgres queries and lower TTFB for SEO.
 *
 * Uses single-command `SET key value EX ttl` so no orphaned key ever lacks a TTL.
 */
export async function getCachedOrFetch<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>,
): Promise<T> {
  const client = getRedis();
  if (!client) return fetcher();

  try {
    const cached = await client.get<T>(key);
    if (cached !== null) return cached;
  } catch {
    // Fail open to primary database if cache read transiently fails.
    return fetcher();
  }

  const fresh = await fetcher();
  try {
    await client.set(key, fresh, { ex: withTtlJitter(ttlSeconds) });
  } catch {
    // Non-fatal: failing to populate cache should never fail the user request.
  }

  return fresh;
}

/**
 * Atomically claims an idempotency lock using `SET ... NX EX` in one command.
 *
 * Use case: Prevents double-charging a customer if they double-click "Checkout"
 * or prevents duplicate webhook side effects when a payment gateway retries.
 * Returns `true` only for the first caller within `ttlSeconds`.
 */
export async function claimIdempotencyKey(
  scope: string,
  idempotencyKey: string,
  ttlSeconds = 300,
): Promise<boolean> {
  const client = getRedis();
  if (!client) return true;

  const key = `comfyklothes:idem:${scope}:${idempotencyKey}`;
  const result = await client.set(key, "1", { nx: true, ex: ttlSeconds });
  return result === "OK";
}
