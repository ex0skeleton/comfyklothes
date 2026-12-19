import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// [PROD-LIMITATION]: Default metadataBase falls back to localhost or *.vercel.app URL
// because comfyklothes.com is not connected yet.
// [PROD-UPGRADE]: Set metadataBase to https://comfyklothes.com in production.
export const metadata: Metadata = {
  title: {
    default: "ComfyKlothes — Everyday Comfort Apparel (Demo)",
    template: "%s | ComfyKlothes",
  },
  description:
    "Full-stack clothing storefront sandbox built on Next.js, Postgres, Redis, SEO/GEO, and first-party client + server-side tracking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
