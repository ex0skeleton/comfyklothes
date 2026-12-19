# Master Plan: LaunchVault (\$0 Full-Stack, SEO & Tracking Sandbox)

> **Goal:** Build a real-world, portfolio-ready full-stack web application deployed on Vercel (`*.vercel.app`) for **\$0**, covering frontend, backend, database, Redis, auth/OAuth, storage, payments (sandbox), security, technical SEO, AI search (GEO/AEO), client-side pixels, and server-side tracking—with thorough documentation and explicit inline `[PROD-LIMITATION]` notes wherever a custom domain or paid tier would differ in production.

---

## 1. Portfolio Concept: LaunchVault (Digital Goods & Template Storefront)

A **Digital Assets & Developer Templates Storefront** (clearly badged *Demo Store — Test Mode Only, No Real Charges*). Every requirement fits naturally:
- **Public Storefront & Programmatic Pages:** Catalog, product detail pages, category guides, and comparison pages (SSR, SEO, JSON-LD, AI search).
- **Auth & OAuth:** Email + Password, Google OAuth, GitHub OAuth, plus RBAC (`USER`, `ADMIN`).
- **Object Storage:** Public thumbnails + private downloadable digital assets unlocked via short-lived presigned URLs after purchase verification (`src/lib/storage.ts` supporting Supabase Storage with zero card hold, or Cloudflare R2).
- **Database + Redis:** Orders, entitlements, webhook logs, and analytics events in Neon Postgres (Drizzle ORM); rate limiting, caching, and checkout idempotency in Upstash Redis.
- **Checkout & Webhooks:** Sandbox checkout (Polar.sh Sandbox, Stripe Test Mode, or signed webhook simulator) with cryptographic signature verification and replay protection.
- **Pixels + Server-Side Tracking:** Full e-commerce funnel (`view_item` → `add_to_cart` → `begin_checkout` → `purchase`) tracked client-side (Consent Mode v2, GTM, GA4, Meta Pixel) and server-side (GA4 Measurement Protocol, Meta CAPI with `event_id` deduplication, plus Postgres telemetry dashboard).

---

## 2. Roadmap Overview

- **Phase 0:** Workspace, GitHub Repo, Continuity Docs (`AGENTS.md`, `docs/*`), `.env.example`, Vercel deployment.
- **Phase 1:** Neon Postgres + Drizzle ORM schema, Upstash Redis rate limiting/caching, `/api/health`, seed data.
- **Phase 2:** Auth.js / Better Auth (Email/Password + Google & GitHub OAuth), RBAC middleware, security headers (`CSP`, etc.).
- **Phase 3:** Pluggable Storage (`src/lib/storage.ts`), 4–6 generated demo digital assets, Admin CRUD, private presigned download endpoint.
- **Phase 4:** Storefront UI, Cart, Sandbox Checkout, Idempotency + Webhook Signature Verification, Purchase Library.
- **Phase 5:** Technical SEO & AI Search (`sitemap.xml`, `robots.txt`, `llms.txt`, `next/og`, JSON-LD, programmatic SEO guides, Core Web Vitals, Google Search Console & Bing verification).
- **Phase 6:** Consent Banner + Consent Mode v2, GTM, GA4, Meta Pixel (`fbq`) with `eventID` & allow-list scoping.
- **Phase 7:** First-party `/api/collect`, GA4 Measurement Protocol, Meta CAPI + SHA-256 PII hashing + `?fbclid=` simulation + deduplication, Postgres Client vs. Server Telemetry Dashboard.
- **Phase 8:** Vitest unit/integration tests, Playwright E2E + SEO smoke tests in GitHub Actions, portfolio `README.md` polish.
