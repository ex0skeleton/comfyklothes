import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Apparel catalog tables for ComfyKlothes.
 *
 * Separation between `products` and `product_variants`:
 * - A product is the SEO/landing entity (`/products/cloud-fleece-hoodie`),
 *   holding canonical metadata, fabric story, and care guide.
 * - Variants represent purchasable size + color SKUs with independent stock and
 *   pricing—essential for accurate Meta Pixel / GA4 `item_variant` tracking.
 */

export const collections = pgTable("collections", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    collectionId: uuid("collection_id").references(() => collections.id, {
      onDelete: "set null",
    }),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    subtitle: text("subtitle").notNull(),
    description: text("description").notNull(),
    fabricDetails: text("fabric_details").notNull(),
    careInstructions: text("care_instructions").notNull(),
    basePriceCents: integer("base_price_cents").notNull(),
    currency: text("currency").default("USD").notNull(),
    // Public preview image key/path (publicly cacheable for storefront & OG cards).
    previewImagePath: text("preview_image_path").notNull(),
    // Private lookbook / care PDF key served only via presigned URL after purchase.
    privateAssetKey: text("private_asset_key"),
    published: boolean("published").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("products_collection_idx").on(table.collectionId),
    index("products_published_idx").on(table.published),
  ],
);

export const productVariants = pgTable(
  "product_variants",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sku: text("sku").notNull().unique(),
    size: text("size").notNull(), // "S" | "M" | "L" | "XL"
    color: text("color").notNull(), // e.g., "Oatmeal", "Charcoal", "Sage"
    priceCents: integer("price_cents").notNull(),
    stockCount: integer("stock_count").default(25).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("product_variants_product_idx").on(table.productId)],
);
