import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { trackingSourceEnum } from "./enums";

/**
 * First-party analytics & attribution telemetry log.
 *
 * Why store events in Postgres in addition to GA4 / Meta CAPI:
 * - Lets you compare `CLIENT` (browser Pixel/GTM) vs. `SERVER` (`/api/collect`)
 *   capture counts using matching `eventId` values—proving how server-side
 *   tracking recovers conversions blocked by browser ad blockers or ITP.
 */
export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    eventId: text("event_id").notNull(),
    eventName: text("event_name").notNull(), // e.g., "view_item", "add_to_cart", "purchase"
    source: trackingSourceEnum("source").notNull(),
    path: text("path").notNull(),
    valueCents: integer("value_cents"),
    currency: text("currency"),
    consentGranted: boolean("consent_granted").default(false).notNull(),
    // Meta browser cookies captured for CAPI Event Match Quality (never raw PII).
    fbp: text("fbp"),
    fbc: text("fbc"),
    ga4Delivered: boolean("ga4_delivered").default(false).notNull(),
    metaDelivered: boolean("meta_delivered").default(false).notNull(),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("analytics_event_id_idx").on(table.eventId),
    index("analytics_name_source_idx").on(table.eventName, table.source),
    index("analytics_created_at_idx").on(table.createdAt),
  ],
);
