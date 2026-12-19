# ComfyKlothes

A portfolio-grade, **\$0-budget** full-stack clothing & apparel storefront built to practice production engineering end to end:

- **Full-Stack:** Next.js (App Router, TypeScript, Tailwind CSS), Neon Postgres (Drizzle ORM), Upstash Redis
- **Security & Auth:** Email/Password + Google & GitHub OAuth, RBAC, rate limiting, CSP & security headers, signed private downloads (order invoices & lookbook PDFs)
- **Payments (Sandbox):** Idempotent checkout + cryptographic webhook verification
- **SEO & AI Search (GEO/AEO):** SSR/SSG, `sitemap.xml`, `robots.txt`, `llms.txt`, JSON-LD (`Product`, `Offer`, `BreadcrumbList`, `FAQPage`), programmatic fabric/sizing guides, Core Web Vitals
- **Client & Server-Side Tracking:** Consent Mode v2, GTM, GA4 + Measurement Protocol, Meta Pixel + CAPI (`event_id` deduplication), Postgres telemetry comparison

> **Demo Notice:** Deployed on `*.vercel.app` (future domain: `comfyklothes.com`) for learning & portfolio demonstration. See [`docs/LIMITATIONS.md`](docs/LIMITATIONS.md) and search for `[PROD-LIMITATION]` in code for real-world production differences.

---

## Documentation & Cross-Machine Continuity

- [`AGENTS.md`](AGENTS.md) — Rules for AI coding agents on any machine
- [`docs/MASTER_PLAN.md`](docs/MASTER_PLAN.md) — 8-phase roadmap
- [`docs/PROGRESS.md`](docs/PROGRESS.md) — Live checklist
- [`docs/HANDOFF.md`](docs/HANDOFF.md) — Rolling session context log
- [`docs/SERVICES.md`](docs/SERVICES.md) — External dashboard tracker (no secrets)
- [`docs/LIMITATIONS.md`](docs/LIMITATIONS.md) — \$0 / no-domain compromises & production upgrades
- [`docs/LEARNING_LOG.md`](docs/LEARNING_LOG.md) — Concept notes for interviews

## Switching to a New Machine

```bash
git clone <your-repo-url>
cd comfyklothes
npm install
npx vercel link
npx vercel env pull .env.local
npm run dev
```

Then tell your coding agent:
> *"Read `AGENTS.md`, `docs/PROGRESS.md`, and `docs/HANDOFF.md`, and continue from the next step."*
