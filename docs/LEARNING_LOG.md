# Learning Log & Architecture Notes

Plain-English explanations of every essential concept, setup step, and trade-off we build—kept concise so you can follow and reuse them in future projects and interviews.

---

## Phase 1 (Part B): Drizzle Schema, Pooled vs. Direct Connections & Idempotent Seeding
- **Pooled vs. Direct (`DATABASE_URL` vs. `DATABASE_URL_UNPOOLED`):**
  App queries (`src/db/index.ts`) use Neon's `-pooler` URL so serverless bursts don't exhaust Postgres connections. Schema migrations (`drizzle.config.ts`) use `DATABASE_URL_UNPOOLED` (direct TCP/SSL) because DDL statements shouldn't run through transaction-mode PgBouncer pooling.
- **Two Driver Transports in `src/db/index.ts`:**
  `neon-http` runs fast single-request HTTP queries for catalog reads and `/api/health`; `Pool` (`neon-serverless`) runs atomic multi-statement transactions (`withTransaction()`) for checkout + stock decrement + webhook fulfillment.
- **Horizontal Schema Design (`src/db/schema/`):**
  - `products` (SEO/landing entity) vs `product_variants` (purchasable size/color SKUs) keeps SEO URLs clean while giving Meta Pixel & GA4 exact SKU/variant tracking.
  - `webhook_events.external_event_id` (`UNIQUE`) guarantees at-most-once payment fulfillment even if gateways retry or Redis TTL expires.
  - `analytics_events` logs `CLIENT` vs `SERVER` events with a shared `event_id` so we can measure ad-blocker recovery later.

---

## Phase 1 (Part A): Serverless Postgres (Neon) & HTTP Redis (Upstash)
- **Why Neon (`@neondatabase/serverless`) + Drizzle ORM:**
  Traditional Postgres TCP pools exhaust connections under serverless bursts. Neon provides pooled serverless connections + Git-like database branches (`neon.ts`, `neon checkout <branch>`), so test/preview environments stay isolated from production.
- **Why HTTP Redis (`@upstash/redis`) instead of `ioredis`:**
  Vercel Functions & Edge middleware are stateless and short-lived; Upstash communicates over HTTPS REST, requiring zero persistent TCP sockets.
- **Cache Stampede Prevention (`withTtlJitter` in `src/lib/redis.ts`):**
  Adding +/- 10% random jitter to cache TTLs spreads out expirations so thousands of catalog keys don't miss at the exact same second and hammer Postgres.
- **Atomic Idempotency (`SET key "1" NX EX ttl`):**
  Checking `EXISTS` then `SET` creates a race condition on double-clicks. Using `SET ... NX EX` claims an idempotency lock atomically in one Redis round-trip—critical for checkout and webhook deduplication.
- **Rate Limiting (`src/lib/ratelimit.ts`):**
  Sliding-window rate limiters (`auth`, `api`, `collect`) use module-scoped `ephemeralCache` so already-blocked IPs are rejected in-memory without wasting Redis commands, plus `timeout: 1000` so Redis latency never locks out real shoppers.

---

## Phase 0: Context-as-Code, CLI Tooling & Environment Parity
- **Cross-Machine Memory (`AGENTS.md`, `docs/PROGRESS.md`, `docs/HANDOFF.md`):**
  AI chats are tied to one machine/session. Keeping the project roadmap, active checklist, and rolling handoff notes in Git means any coding agent on a new laptop can pick up exact context in seconds.
- **Secrets Sync (`vercel env pull .env.local`):**
  Never commit `.env.local` to Git. Commit `.env.example` (variable names only) and store real values in Vercel Project Environment Variables. On any new machine: `git clone` → `npm install` → `vercel link` → `vercel env pull .env.local`.
- **`.gitignore` Gotcha (`.env*` + `!.env.example`):**
  `create-next-app` ignores `.env*` by default, which accidentally hides `.env.example` unless explicitly re-included with `!.env.example`.
- **Next.js 16 `AGENTS.md` Managed Blocks:**
  Next.js 16 re-writes `<!-- BEGIN:nextjs-agent-rules -->` inside `AGENTS.md` during `next dev`. Keeping those blocks committed prevents noisy dirty diffs on every run.
- **Vercel CLI + MCP Setup:**
  `vercel` CLI (`npm i -g vercel@latest`) handles local linking, env pulling, and deployments; the Vercel plugin + MCP server gives the coding agent direct read/inspect access to deployments, logs, and documentation.
