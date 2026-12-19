import { NextResponse } from "next/server";
import { pingDb } from "@/db";
import { pingRedis } from "@/lib/redis";

/**
 * GET /api/health
 *
 * Purpose: Infrastructure readiness probe checking both Lakebase Postgres (Neon)
 * and Upstash Redis latency in parallel.
 *
 * Use case:
 * - Portfolio & uptime checks (`curl https://comfyklothes.vercel.app/api/health`).
 * - Immediately distinguishes "not configured yet" from "configured but unreachable".
 */
export async function GET() {
  const [postgres, redis] = await Promise.all([pingDb(), pingRedis()]);

  const dbHealthy = !postgres.configured || postgres.ok;
  const redisHealthy = !redis.configured || redis.ok;
  const allConfiguredHealthy = postgres.ok && redis.ok;

  const status = allConfiguredHealthy
    ? "healthy"
    : dbHealthy && redisHealthy
      ? "partial"
      : "degraded";

  const httpStatus = dbHealthy && redisHealthy ? 200 : 503;

  return NextResponse.json(
    {
      service: "comfyklothes",
      status,
      timestamp: new Date().toISOString(),
      dependencies: {
        postgres,
        redis,
      },
    },
    {
      status: httpStatus,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
