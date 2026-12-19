# Learning Log & Architecture Notes

Plain-English explanations of every essential concept, setup step, and trade-off we build—kept concise so you can follow and reuse them in future projects and interviews.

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
