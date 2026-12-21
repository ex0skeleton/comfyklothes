# Learning Log & Architecture Notes

Plain-English explanations of every essential concept, setup step, and trade-off we build—kept concise so you can follow and reuse them in future projects and interviews.

---

## Phase 2 (Lesson 1): HTTP Security Headers & CSP Trade-offs
- **HTTP response headers:** Key-value metadata returned by the server alongside every HTTP response, before the response body. Browsers read them to enforce transport, framing, content-type, origin, and script-execution policies.
- **Headers configured in `next.config.ts` (`async headers()`):**
  - `Content-Security-Policy` (**CSP**): An allowlist defining valid **origins** (scheme + host + port) for scripts, styles, images, fonts, `fetch`/`XHR` endpoints (`connect-src`), embedded objects (`object-src`), `<base>` URLs (`base-uri`), `<form action>` targets (`form-action`), and parent framing (`frame-ancestors`). Primary defense against **XSS** (Cross-Site Scripting — injecting untrusted JavaScript into a page to steal session cookies, tokens, or DOM data).
    - *Static CSP vs. nonce-based CSP:* A **nonce** (*number used once*) is a cryptographically random token generated per request and attached to both the CSP header and trusted `<script>` tags. In Next.js 16, nonces require dynamic rendering on every request, disabling static optimization, CDN caching, and **Partial Prerendering (PPR)** (`cacheComponents: true` + `partialPrefetching: true`). Defining CSP statically in `next.config.ts` preserves static prerendering and low TTFB for SEO (Phase 5), at the trade-off of allowing `'unsafe-inline'` for Next.js bootstrap scripts.
    - *Environment gating:* `'unsafe-eval'` is included only when `NODE_ENV === "development"` (React's dev error-stack tooling uses `eval`). `upgrade-insecure-requests` is excluded in dev so browsers do not rewrite `http://localhost:3000` subresources to HTTPS.
    - *Future Phase 6 update:* Third-party tracking domains (GTM, GA4, Meta Pixel) must be explicitly added to `script-src`, `connect-src`, and `img-src`, or the browser will block them and log CSP violation errors.
  - `X-Frame-Options: DENY`: Legacy header (superseded by CSP `frame-ancestors 'none'`) instructing older browsers never to render the site inside an `<iframe>`, `<frame>`, or `<object>`. Mitigates **clickjacking** (UI redressing attacks that overlay transparent frames over decoy UI).
  - `X-Content-Type-Options: nosniff`: Disables **MIME-type sniffing**, preventing browsers from ignoring the server's `Content-Type` header and executing uploaded/misconfigured assets (e.g., an image or text response) as JavaScript.
  - `Referrer-Policy: strict-origin-when-cross-origin`: Controls the HTTP `Referer` header sent on outgoing navigations/requests. Same-origin requests send the full URL; cross-origin HTTPS-to-HTTPS requests send only the **origin** (`https://comfyklothes.vercel.app`), preventing path/query leaks (e.g., order IDs or tokens in URLs); HTTPS-to-HTTP downgrades send nothing.
  - `Permissions-Policy`: Disables unused browser APIs (`camera`, `microphone`, `geolocation`, `browsing-topics`) at the document level using `feature=()` syntax (empty allowlist), shrinking the attack surface if an XSS bug or third-party script ever executes.
- **`poweredByHeader: false`:** Suppresses `X-Powered-By: Next.js`, reducing trivial **fingerprinting** (automated scanners identifying the stack/version to match known CVEs).
- **Why `Strict-Transport-Security` (HSTS) with `preload` is omitted for now:** Vercel already serves HTTPS and sets HSTS on `*.vercel.app`. Adding `preload` submits a domain to browsers' hardcoded HTTPS-only preload lists, which is irreversible in the short term and should only be enabled on an owned custom domain (`comfyklothes.com`).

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
