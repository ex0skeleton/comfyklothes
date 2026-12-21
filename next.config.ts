import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Content Security Policy (CSP) — tells the browser which sources are allowed
 * to load scripts, styles, images, fonts, and forms on ComfyKlothes.
 *
 * Why set CSP statically in `next.config.ts` instead of per-request nonces:
 * - Nonce-based CSP forces dynamic rendering on every request, which disables
 *   static prerendering / CDN caching and breaks Partial Prerendering (PPR).
 * - Keeping it here preserves fast static pages & SEO (important for Phase 5).
 * - In Phase 6, we'll explicitly add GTM, GA4, and Meta Pixel domains here.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Legacy backup to CSP `frame-ancestors 'none'` — blocks clickjacking in older browsers.
  { key: "X-Frame-Options", value: "DENY" },
  // Stops browsers from "guessing" a file's type (prevents disguised-script uploads).
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Shares only our site origin (not full private URLs) when a user clicks an external link.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Locks down powerful browser hardware/tracking APIs our clothing store doesn't need.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  // Hide the `X-Powered-By: Next.js` header so we don't advertise our framework version.
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
