import { pgEnum } from "drizzle-orm/pg-core";

/**
 * Shared Postgres enums for ComfyKlothes.
 * Keeping enums in one module prevents circular imports across schema files.
 */

export const userRoleEnum = pgEnum("user_role", ["USER", "ADMIN"]);

export const orderStatusEnum = pgEnum("order_status", [
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
]);

export const paymentProviderEnum = pgEnum("payment_provider", [
  "POLAR",
  "STRIPE",
  "MOCK",
]);

// Tracks whether an analytics event arrived via browser pixel or server /api/collect.
export const trackingSourceEnum = pgEnum("tracking_source", [
  "CLIENT",
  "SERVER",
]);
