# Production Limitations & Upgrade Matrix (\$0 / No-Domain Constraints)

This file tracks every intentional compromise made because we are building on **free tiers with no custom domain (`*.vercel.app`)**. Every item below is also marked in code using `// [PROD-LIMITATION]:` and `// [PROD-UPGRADE]:`.

| ID | Area | Current Sandbox Limitation | Production Upgrade Required | Status |
| :--- | :--- | :--- | :--- | :--- |
| `LIM-01` | **Domain & DNS** | Hosted on shared `*.vercel.app` subdomain; no root DNS control (`A`, `CNAME`, `TXT`, `MX`). | Purchase `comfyklothes.com` and configure DNS records. | Active (Phase 0) |
| `LIM-02` | **SEO Authority & GSC** | Cannot use Search Console Domain Property (DNS TXT); Vercel preview URLs send `X-Robots-Tag: noindex`; shared platform subdomain is for technical practice only, not long-term ranking. | Use GSC Domain Property on owned root domain + build domain authority. | Planned (Phase 5) |
| `LIM-03` | **Email Deliverability** | Resend free tier without verified custom domain restricts sending to your own verified email address; no custom `SPF`/`DKIM`/`DMARC`. | Verify sending domain DNS (`SPF`, `DKIM`, `DMARC`) in Resend/Postmark. | Planned (Phase 2) |
| `LIM-04` | **Object Storage** | Cloudflare R2 requires a card with ~\$1–\$5 temp auth hold; zero-balance setups start on Supabase Storage via `src/lib/storage.ts`. | Point `STORAGE_PROVIDER=r2` to Cloudflare R2 + custom CDN domain (`cdn.yourdomain.com`). | Planned (Phase 3) |
| `LIM-05` | **Payments** | Running in Sandbox/Test mode (Polar.sh Sandbox / Stripe Test Mode / signed simulator); no real payouts or live tax/KYC. | Complete Merchant of Record / Stripe KYC & switch to live API/webhook keys. | Planned (Phase 4) |
| `LIM-06` | **Meta Domain & AEM** | Cannot verify `vercel.app` in Meta Business Settings; Domain-level Aggregated Event Measurement and live ad ROAS attribution cannot be tested without owned domain + ad spend. | Verify custom domain via Meta DNS TXT and link to live ad account. | Planned (Phase 6–7) |
| `LIM-07` | **Server-Side Tracking Host** | Using same-origin `/api/collect` proxy instead of a first-party tracking subdomain (`metrics.comfyklothes.com`) or Cloud Run sGTM (needs billing card). | Deploy sGTM or proxy behind `metrics.comfyklothes.com` CNAME to mitigate browser ITP cookie limits. | Planned (Phase 7) |
