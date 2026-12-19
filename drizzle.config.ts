import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { defineConfig } from "drizzle-kit";

// Load .env.local first (Next.js convention), falling back to .env if present.
if (existsSync(".env.local")) loadEnvFile(".env.local");
if (existsSync(".env")) loadEnvFile(".env");

/**
 * Drizzle Kit configuration for Neon Postgres schema management.
 *
 * Why `DATABASE_URL_UNPOOLED` for migrations:
 * - Runtime app queries use the pooled `-pooler` URL (`DATABASE_URL`) for high
 *   serverless concurrency.
 * - DDL migrations (`drizzle-kit push` / `migrate`) should use a direct,
 *   non-pooled connection (`DATABASE_URL_UNPOOLED`) to avoid PgBouncer session issues.
 */
export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "",
  },
  strict: true,
  verbose: true,
});
