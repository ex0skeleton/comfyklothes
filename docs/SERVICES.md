# External Services & Dashboards Tracker (No Secrets!)

> **SECURITY RULE:** Never put passwords, API keys, or tokens in this file. Store secrets in `.env.local` and Vercel Environment Variables, and store logins in your password manager (e.g., Bitwarden).

| Service | Purpose | Dashboard URL | Account Email / Handle | Project / Resource Name | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **GitHub** | Code & Context-as-Code | https://github.com | `ex0skeleton` | `comfyklothes` (`https://github.com/ex0skeleton/comfyklothes.git`) | Configured (Phase 0) |
| **Vercel** | Hosting (`*.vercel.app`) & Env Sync | https://vercel.com/dashboard | `exoskeldev-6515` (Team: `exo-skeleton`) | `comfyklothes` (`https://comfyklothes.vercel.app`) | Configured (Phase 0) |
| **Neon** | Serverless Postgres | https://console.neon.tech/app/projects/winter-credit-87871468/ | Org `org-empty-dawn-66601605` | `ComfyKlothes` (`winter-credit-87871468`, branch `production`, `aws-eu-central-1`) | Configured (Phase 1 — `.env.local` + Vercel synced) |
| **Upstash** | Serverless Redis | https://console.upstash.com/redis/ae236bcd-5bf7-4536-ae8d-c492ebcc16d2 | Authorized via Upstash MCP (OAuth) | `comfyklothes-redis` (`ae236bcd-5bf7-4536-ae8d-c492ebcc16d2`, `eu-central-1`, free plan) | Configured (Phase 1 — `.env.local` + Vercel synced) |
| **Google Cloud** | Google OAuth App | https://console.cloud.google.com | *(fill in)* | — | Pending (Phase 2) |
| **GitHub OAuth** | GitHub OAuth App | https://github.com/settings/developers | *(fill in)* | — | Pending (Phase 2) |
| **Resend** | Transactional Email (Dev) | https://resend.com | *(fill in)* | — | Pending (Phase 2) |
| **Supabase / R2** | Private Asset Storage | https://supabase.com/dashboard | *(fill in)* | — | Pending (Phase 3) |
| **Polar.sh / Stripe** | Sandbox Checkout & Webhooks | https://sandbox.polar.sh | *(fill in)* | — | Pending (Phase 4) |
| **Search Console** | Indexing & Sitemaps | https://search.google.com/search-console | *(fill in)* | — | Pending (Phase 5) |
| **Bing Webmaster** | Bing & Copilot Indexing | https://www.bing.com/webmasters | *(fill in)* | — | Pending (Phase 5) |
| **GTM + GA4** | Client Tagging & Analytics | https://tagmanager.google.com | *(fill in)* | — | Pending (Phase 6) |
| **Meta Events Mgr** | Meta Pixel & CAPI Test Events | https://business.facebook.com/events_manager2 | *(fill in)* | — | Pending (Phase 6–7) |
