# Project Progress Tracker

**Current Phase:** Phase 2 — Authentication, OAuth & Security Baseline
**Last Updated:** 2026-12-20

---

## Phase 0: Workspace, Repo & Continuity Foundation
- [x] Initialize Next.js App Router + TypeScript + Tailwind + ESLint project
- [x] Create `AGENTS.md` and `docs/` continuity framework (`MASTER_PLAN.md`, `PROGRESS.md`, `HANDOFF.md`, `LIMITATIONS.md`, `SERVICES.md`, `LEARNING_LOG.md`)
- [x] Configure `.gitignore` (`!.env.example`) and create `.env.example`
- [x] Verify `npm run lint`, `npx tsc --noEmit`, and `npm run build` pass locally
- [x] Install & authenticate Vercel CLI (`exoskeldev-6515`) + official Vercel plugin & MCP server
- [x] Initial Git commit pushed to GitHub repository (`https://github.com/ex0skeleton/comfyklothes.git`)
- [x] Link Vercel project (`https://comfyklothes.vercel.app`) and deploy Phase 0 baseline

## Phase 1: Database, Redis & Core Domain Modeling
- [x] Link Neon Postgres (`winter-credit-87871468`, `org-empty-dawn-66601605`) & pull env vars into `.env.local`
- [x] Configure Upstash MCP/CLI, create Upstash Redis DB (`comfyklothes-redis`, `eu-central-1`, free plan), & add REST credentials to `.env.local`
- [x] Install `@upstash/redis` & `@upstash/ratelimit` and implement `src/lib/redis.ts` + `src/lib/ratelimit.ts`
- [x] Sync `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `UPSTASH_REDIS_REST_URL`, & `UPSTASH_REDIS_REST_TOKEN` to Vercel project (`Production, Preview` as Secret; `Development` as Config)
- [x] Configure Drizzle ORM (`drizzle.config.ts`, modular apparel schema in `src/db/schema/`, `src/db/index.ts`, pushed to Neon)
- [x] Build `/api/health` checking Postgres + Redis connectivity (verified `"status": "healthy"` locally & on `https://comfyklothes.vercel.app/api/health`)
- [x] Create idempotent seed script (`src/db/seed.ts`) for ComfyKlothes apparel catalog & variants

## Phase 2: Authentication, OAuth & Security Baseline
- [ ] Configure Google OAuth & GitHub OAuth apps *(User action)*
- [ ] Implement Auth (Email/Password + Email Verification / Magic Link OTP + Google & GitHub OAuth) with RBAC (`USER`, `ADMIN`)
- [ ] Add protected route middleware + Redis login rate limiting
- [x] Add HTTP security headers (`CSP`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Content-Type-Options`)

## Phase 3: Storage (Supabase / R2) & Admin CRUD
- [ ] Provision Supabase Storage (or Cloudflare R2) *(User action)*
- [ ] Implement `src/lib/storage.ts` adapter (presigned/signed URLs)
- [ ] Generate demo apparel images & private order invoice/care-guide PDF templates
- [ ] Build Admin product management & secure entitlement-checked download endpoint

## Phase 4: Storefront Frontend & Checkout / Webhooks (Sandbox)
- [ ] Provision Polar.sh Sandbox or Stripe Test Mode *(User action)*
- [ ] Build storefront UI (Home, Catalog, Product Detail, Cart, Purchase Library)
- [ ] Implement idempotent checkout + cryptographic webhook verification + `webhook_events` replay guard

## Phase 5: Technical SEO & AI Search (GEO / AEO)
- [ ] Implement `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, canonicals, `next/og`
- [ ] Add validated JSON-LD (`Organization`, `Product`, `BreadcrumbList`, `FAQPage`)
- [ ] Build programmatic SEO guides (`/guides/[slug]`)
- [ ] Verify production `*.vercel.app` in Google Search Console & Bing Webmaster Tools *(User action)*

## Phase 6: Client-Side Pixels & Consent Management
- [ ] Build Consent Banner + Google Consent Mode v2
- [ ] Wire GTM + typed `dataLayer` e-commerce events + GA4 + Meta Pixel (`fbq` with `eventID`)
- [ ] Verify in GA4 DebugView, GTM Preview, Meta Pixel Helper, and Meta Test Events *(User action)*

## Phase 7: Server-Side Tracking, Deduplication & Telemetry Dashboard
- [ ] Build first-party `/api/collect` proxy endpoint
- [ ] Implement GA4 Measurement Protocol + Meta CAPI (SHA-256 PII, `_fbp`/`_fbc`, `event_id` deduplication)
- [ ] Add `?fbclid=` click-ID simulation + Admin Client-vs-Server Telemetry Dashboard

## Phase 8: Testing, CI/CD, Security Review & Portfolio Polish
- [ ] Add Vitest unit/integration tests
- [ ] Add Playwright E2E + SEO smoke tests + GitHub Actions CI
- [ ] Finalize portfolio `README.md` with architecture diagrams and limitations summary
