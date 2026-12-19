import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { eq } from "drizzle-orm";
import { getDb } from "./index";
import { collections, productVariants, products } from "./schema";

// Load .env.local when run standalone via `npx tsx src/db/seed.ts`.
if (existsSync(".env.local")) loadEnvFile(".env.local");
if (existsSync(".env")) loadEnvFile(".env");

/**
 * Idempotent seed script for ComfyKlothes apparel catalog & variants.
 * Safe to re-run across machines: skips existing slugs/SKUs via `onConflictDoNothing`.
 */
const SEED_COLLECTIONS = [
  {
    slug: "hoodies-sweatshirts",
    name: "Hoodies & Sweatshirts",
    description:
      "Heavyweight organic cotton fleece hoodies and French terry crewnecks built for daily comfort.",
    seoTitle: "Organic Cotton Hoodies & Sweatshirts | ComfyKlothes",
    seoDescription:
      "Shop heavyweight 420gsm organic cotton hoodies and French terry crewnecks designed for all-day comfort.",
  },
  {
    slug: "everyday-tees",
    name: "Everyday Tees",
    description:
      "Breathable combed-cotton jersey t-shirts with a relaxed drape and reinforced collar.",
    seoTitle: "Heavyweight Combed Cotton Everyday Tees | ComfyKlothes",
    seoDescription:
      "Relaxed-fit 260gsm combed cotton t-shirts engineered to hold their shape wash after wash.",
  },
  {
    slug: "loungewear-accessories",
    name: "Loungewear & Cozy Essentials",
    description:
      "Soft brushed modal-cotton joggers and thermoregulating knit accessories.",
    seoTitle: "Loungewear Joggers & Cozy Knit Accessories | ComfyKlothes",
    seoDescription:
      "Ultra-soft brushed loungewear joggers and merino-blend accessories for home and travel.",
  },
] as const;

const SEED_PRODUCTS = [
  {
    collectionSlug: "hoodies-sweatshirts",
    slug: "cloudfleece-oversized-hoodie",
    name: "CloudFleece Oversized Hoodie",
    subtitle: "420gsm brushed organic cotton · Relaxed boxy fit",
    description:
      "Cut with dropped shoulders and double-lined hood from 420gsm ring-spun organic cotton fleece for cozy warmth without bulk.",
    fabricDetails: "100% GOTS-certified organic ring-spun cotton (420 GSM), pre-shrunk.",
    careInstructions: "Machine wash cold inside out on gentle cycle. Lay flat or tumble dry low.",
    basePriceCents: 7800,
    previewImagePath: "/images/products/cloudfleece-hoodie.svg",
    privateAssetKey: "guides/cloudfleece-care-lookbook.pdf",
    variants: [
      { sku: "CK-CFH-OAT-S", size: "S", color: "Oatmeal", priceCents: 7800, stockCount: 18 },
      { sku: "CK-CFH-OAT-M", size: "M", color: "Oatmeal", priceCents: 7800, stockCount: 25 },
      { sku: "CK-CFH-OAT-L", size: "L", color: "Oatmeal", priceCents: 7800, stockCount: 20 },
      { sku: "CK-CFH-CHR-M", size: "M", color: "Charcoal", priceCents: 7800, stockCount: 22 },
      { sku: "CK-CFH-CHR-L", size: "L", color: "Charcoal", priceCents: 7800, stockCount: 15 },
    ],
  },
  {
    collectionSlug: "hoodies-sweatshirts",
    slug: "airsoft-everyday-crewneck",
    name: "AirSoft Everyday Crewneck",
    subtitle: "360gsm loopback French terry · Year-round layer",
    description:
      "Breathable loopback French terry sweatshirt with ribbed side gussets for unrestricted movement from desk to weekend.",
    fabricDetails: "85% organic cotton, 15% recycled polyester loopback terry (360 GSM).",
    careInstructions: "Machine wash cold with like colors. Do not bleach. Warm iron if needed.",
    basePriceCents: 6400,
    previewImagePath: "/images/products/airsoft-crewneck.svg",
    privateAssetKey: "guides/airsoft-care-lookbook.pdf",
    variants: [
      { sku: "CK-AEC-SAG-S", size: "S", color: "Sage", priceCents: 6400, stockCount: 14 },
      { sku: "CK-AEC-SAG-M", size: "M", color: "Sage", priceCents: 6400, stockCount: 24 },
      { sku: "CK-AEC-MID-L", size: "L", color: "Midnight", priceCents: 6400, stockCount: 19 },
    ],
  },
  {
    collectionSlug: "everyday-tees",
    slug: "breatheeasy-heavyweight-tee",
    name: "BreatheEasy Heavyweight Tee",
    subtitle: "260gsm combed cotton jersey · Zero-twist softness",
    description:
      "Structured enough to wear solo, soft enough to sleep in—finished with a 1-inch high-density ribbed collar that never bacon-necks.",
    fabricDetails: "100% long-staple combed cotton jersey (260 GSM), garment-washed.",
    careInstructions: "Machine wash cold. Hang dry or tumble dry low.",
    basePriceCents: 3600,
    previewImagePath: "/images/products/breatheeasy-tee.svg",
    privateAssetKey: "guides/cotton-care-lookbook.pdf",
    variants: [
      { sku: "CK-BHT-WHT-M", size: "M", color: "Cloud White", priceCents: 3600, stockCount: 35 },
      { sku: "CK-BHT-WHT-L", size: "L", color: "Cloud White", priceCents: 3600, stockCount: 30 },
      { sku: "CK-BHT-ESP-M", size: "M", color: "Espresso", priceCents: 3600, stockCount: 28 },
      { sku: "CK-BHT-ESP-XL", size: "XL", color: "Espresso", priceCents: 3600, stockCount: 16 },
    ],
  },
  {
    collectionSlug: "loungewear-accessories",
    slug: "sunday-lounge-joggers",
    name: "Sunday Lounge Joggers",
    subtitle: "Brushed modal-cotton blend · Tapered relaxed leg",
    description:
      "Ultra-plush lounge joggers featuring deep zippered phone pockets, soft encased elastic waistband, and ankle cuffs.",
    fabricDetails: "58% organic cotton, 37% TENCEL modal, 5% elastane (320 GSM).",
    careInstructions: "Cold gentle wash. Air dry recommended to preserve modal softness.",
    basePriceCents: 6800,
    previewImagePath: "/images/products/sunday-joggers.svg",
    privateAssetKey: "guides/loungewear-care-lookbook.pdf",
    variants: [
      { sku: "CK-SLJ-CHR-S", size: "S", color: "Charcoal", priceCents: 6800, stockCount: 20 },
      { sku: "CK-SLJ-CHR-M", size: "M", color: "Charcoal", priceCents: 6800, stockCount: 26 },
      { sku: "CK-SLJ-OAT-L", size: "L", color: "Oatmeal", priceCents: 6800, stockCount: 18 },
    ],
  },
  {
    collectionSlug: "loungewear-accessories",
    slug: "merino-cozy-ribbed-beanie",
    name: "Merino Cozy Ribbed Beanie",
    subtitle: "Extrafine merino-cotton rib knit · One size",
    description:
      "Itch-free breathable ribbed cuff beanie blending extrafine merino wool warmth with soft combed cotton.",
    fabricDetails: "50% extrafine merino wool, 50% organic cotton.",
    careInstructions: "Hand wash cold and reshape flat to dry.",
    basePriceCents: 2800,
    previewImagePath: "/images/products/merino-beanie.svg",
    privateAssetKey: "guides/knitwear-care-lookbook.pdf",
    variants: [
      { sku: "CK-MCB-OAT-OS", size: "One Size", color: "Oatmeal", priceCents: 2800, stockCount: 40 },
      { sku: "CK-MCB-SAG-OS", size: "One Size", color: "Sage", priceCents: 2800, stockCount: 32 },
    ],
  },
] as const;

async function main() {
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL is missing. Check .env.local before seeding.");
  }

  console.log("Seeding ComfyKlothes collections...");
  for (const col of SEED_COLLECTIONS) {
    await db
      .insert(collections)
      .values(col)
      .onConflictDoNothing({ target: collections.slug });
  }

  const allCollections = await db.select().from(collections);
  const collectionMap = new Map(allCollections.map((c) => [c.slug, c.id]));

  console.log("Seeding ComfyKlothes products & variants...");
  for (const item of SEED_PRODUCTS) {
    const collectionId = collectionMap.get(item.collectionSlug) ?? null;

    await db
      .insert(products)
      .values({
        collectionId,
        slug: item.slug,
        name: item.name,
        subtitle: item.subtitle,
        description: item.description,
        fabricDetails: item.fabricDetails,
        careInstructions: item.careInstructions,
        basePriceCents: item.basePriceCents,
        previewImagePath: item.previewImagePath,
        privateAssetKey: item.privateAssetKey,
        published: true,
      })
      .onConflictDoNothing({ target: products.slug });

    const [product] = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.slug, item.slug))
      .limit(1);

    if (!product) continue;

    for (const variant of item.variants) {
      await db
        .insert(productVariants)
        .values({
          productId: product.id,
          sku: variant.sku,
          size: variant.size,
          color: variant.color,
          priceCents: variant.priceCents,
          stockCount: variant.stockCount,
        })
        .onConflictDoNothing({ target: productVariants.sku });
    }
  }

  console.log("Seed complete.");
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
