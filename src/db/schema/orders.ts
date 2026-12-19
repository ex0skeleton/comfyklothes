import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { productVariants, products } from "./catalog";
import { orderStatusEnum, paymentProviderEnum } from "./enums";

/**
 * Sandbox checkout, entitlements, and webhook replay-protection tables.
 *
 * Why `webhook_events`:
 * - Payment gateways retry webhooks on network timeouts. Storing `externalEventId`
 *   with a UNIQUE constraint guarantees at-most-once fulfillment in Postgres
 *   even if Redis TTL expires.
 */

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderNumber: text("order_number").notNull().unique(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    customerEmail: text("customer_email").notNull(),
    status: orderStatusEnum("status").default("PENDING").notNull(),
    provider: paymentProviderEnum("provider").default("POLAR").notNull(),
    externalCheckoutId: text("external_checkout_id").unique(),
    totalCents: integer("total_cents").notNull(),
    currency: text("currency").default("USD").notNull(),
    // Shared event_id used to deduplicate browser Purchase Pixel vs. server CAPI.
    trackingEventId: text("tracking_event_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("orders_user_idx").on(table.userId),
    index("orders_email_idx").on(table.customerEmail),
  ],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "restrict" }),
    variantId: uuid("variant_id")
      .notNull()
      .references(() => productVariants.id, { onDelete: "restrict" }),
    quantity: integer("quantity").notNull(),
    unitPriceCents: integer("unit_price_cents").notNull(),
  },
  (table) => [index("order_items_order_idx").on(table.orderId)],
);

// Grants authenticated buyers short-lived presigned download access to order PDFs/lookbooks.
export const downloadEntitlements = pgTable(
  "download_entitlements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    assetKey: text("asset_key").notNull(),
    downloadCount: integer("download_count").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("entitlements_user_idx").on(table.userId),
    index("entitlements_order_idx").on(table.orderId),
  ],
);

export const webhookEvents = pgTable("webhook_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  provider: paymentProviderEnum("provider").notNull(),
  externalEventId: text("external_event_id").notNull().unique(),
  eventType: text("event_type").notNull(),
  payload: jsonb("payload").notNull(),
  processedAt: timestamp("processed_at", { withTimezone: true }).defaultNow().notNull(),
});
