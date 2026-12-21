# AGENTS.md — Coding Agent Instructions & Cross-Machine Context Rules

> **IMPORTANT:** Read this file, `docs/PROGRESS.md`, and `docs/HANDOFF.md` at the start of every session on any machine before writing code.

## Project Identity
- **Name:** ComfyKlothes (Learning & Portfolio Full-Stack Clothing Storefront)
- **Budget & Hosting Constraints:** \$0 budget, deployed on Vercel Hobby (`*.vercel.app`), **no custom domain yet** (future domain: `comfyklothes.com`).
- **Goal:** Production-grade engineering (Next.js App Router, Postgres, Drizzle ORM, Upstash Redis, Auth/OAuth, Private Storage, Sandbox Checkout/Webhooks, Security, Technical SEO, AI Search/GEO, Client Pixels, and Server-Side Tracking).

## Mandatory Session Workflow (Cross-Machine Continuity)
1. **Session Start:**
   - Read `docs/PROGRESS.md` to see the current phase and open checklist items.
   - Read `docs/HANDOFF.md` (top entry) to understand the last session's context, active blockers, and next step.
   - Check `docs/SERVICES.md` before asking the user to set up external dashboards.
2. **During Work:**
   - Proceed step by step—do not skip verification or rush across multiple phases at once.
   - Never commit `.env.local` or real secrets. Only update `.env.example` with placeholder keys.
   - Explain *why* non-obvious architectural or security choices are made.
   - **Explanation Style:** Be technical and detailed (avoid oversimplified analogies), and clearly define every technical term when introduced so the user learns real engineering concepts directly.
3. **Production Limitation Comment Convention (Mandatory):**
   Whenever we implement a workaround, simulation, or constrained setup caused by \$0 free tiers or not owning a custom domain, add **both** inline code comments and an entry in `docs/LIMITATIONS.md`:
   ```ts
   // [PROD-LIMITATION]: <What is missing/simulated due to no domain or $0 tier>
   // [PROD-UPGRADE]: <Exact change required in real paid production>
   ```
4. **Session End:**
   - Update `docs/PROGRESS.md` checkboxes (`[x]`, `[/]`, `[ ]`).
   - Prepend a concise new session entry at the top of `docs/HANDOFF.md` (completed work, files changed, manual user actions needed, exact next step).
   - Update `docs/LEARNING_LOG.md` if new concepts were introduced.
   - Verify `npm run lint` and `npm run build` pass before wrapping up.

## Engineering & Security Standards
- **Language & Stack:** TypeScript (`strict`), Next.js App Router (`src/`), Tailwind CSS, Drizzle ORM (Neon Postgres), Upstash Redis.
- **Code Style & Structure:** Keep code clean, modular/horizontal (small single-purpose files and helpers, shallow nesting, early returns), and easy to read.
- **Educational Code Comments (Mandatory):** Write concise, practical comments explaining **purpose, why, and real-world use case** on non-trivial modules—especially tracking (Pixels, CAPI, GTM, Consent), security headers/guards, webhook signatures, Redis rate limiting/caching, storage presigned URLs, and SEO/AI-search schemas. Skip noisy comments on obvious syntax or routine boilerplate.
- **Validation:** Validate all external inputs (API bodies, query params, webhook payloads, env vars) with Zod.
- **Security:** Never expose secrets to `NEXT_PUBLIC_*` variables. Always verify auth + authorization (RBAC / resource ownership) server-side before issuing presigned URLs or mutating DB state.
- **Webhooks & Payments:** Always verify cryptographic signatures on raw request bodies and enforce idempotency using DB unique constraints + Redis keys.
- **Tracking & Privacy:** Gate client-side tracking behind user consent state; SHA-256 hash normalized PII before sending server-side Meta CAPI payloads; always pass matching `event_id` for Browser Pixel + Server CAPI deduplication.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
