import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Price alerts table for tracking user-defined price thresholds
 * Users can set alerts for specific routes and get notified when prices drop
 */
export const priceAlerts = mysqlTable("price_alerts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  // Route information
  originCode: varchar("originCode", { length: 3 }).notNull(),
  originName: varchar("originName", { length: 255 }).notNull(),
  destinationCode: varchar("destinationCode", { length: 3 }).notNull(),
  destinationName: varchar("destinationName", { length: 255 }).notNull(),
  // Date range for the alert
  departureDate: varchar("departureDate", { length: 10 }).notNull(), // YYYY-MM-DD
  returnDate: varchar("returnDate", { length: 10 }), // Optional for one-way
  // Alert settings
  targetPrice: decimal("targetPrice", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  // Search parameters
  adults: int("adults").default(1).notNull(),
  travelClass: varchar("travelClass", { length: 20 }).default("ECONOMY"),
  // Status
  isActive: boolean("isActive").default(true).notNull(),
  lastCheckedPrice: decimal("lastCheckedPrice", { precision: 10, scale: 2 }),
  lastCheckedAt: timestamp("lastCheckedAt"),
  triggeredAt: timestamp("triggeredAt"), // When price dropped below target
  // Timestamps
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PriceAlert = typeof priceAlerts.$inferSelect;
export type InsertPriceAlert = typeof priceAlerts.$inferInsert;
