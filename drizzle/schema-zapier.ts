import { int, mysqlTable, text, varchar, json, timestamp, boolean } from "drizzle-orm/mysql-core";

/**
 * Zapier Connections - Store Zapier OAuth tokens and connection info
 */
export const zapierConnections = mysqlTable("zapierConnections", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  
  // OAuth tokens
  accessToken: text("accessToken").notNull(),
  refreshToken: text("refreshToken"),
  tokenExpiresAt: timestamp("tokenExpiresAt"),
  
  // Connection info
  zapierUserId: varchar("zapierUserId", { length: 255 }).notNull(),
  zapierEmail: varchar("zapierEmail", { length: 255 }),
  
  // Connection status
  isActive: boolean("isActive").default(true),
  lastSyncAt: timestamp("lastSyncAt"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ZapierConnection = typeof zapierConnections.$inferSelect;
export type InsertZapierConnection = typeof zapierConnections.$inferInsert;

/**
 * Zapier Webhooks - Store webhook configurations for different events
 */
export const zapierWebhooks = mysqlTable("zapierWebhooks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  connectionId: int("connectionId").notNull(),
  
  // Webhook info
  webhookUrl: text("webhookUrl").notNull(),
  webhookId: varchar("webhookId", { length: 255 }).notNull().unique(),
  
  // Event configuration
  eventType: varchar("eventType", { length: 255 }).notNull(), // 'report_generated', 'report_sent', etc.
  
  // Filter conditions
  filters: json("filters").$type<{
    reportTypes?: string[];
    scheduleIds?: number[];
    templateIds?: number[];
  }>(),
  
  // Status
  isActive: boolean("isActive").default(true),
  lastTriggeredAt: timestamp("lastTriggeredAt"),
  triggerCount: int("triggerCount").default(0),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ZapierWebhook = typeof zapierWebhooks.$inferSelect;
export type InsertZapierWebhook = typeof zapierWebhooks.$inferInsert;

/**
 * Zapier Events - Log all Zapier webhook triggers
 */
export const zapierEvents = mysqlTable("zapierEvents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  webhookId: int("webhookId").notNull(),
  
  // Event details
  eventType: varchar("eventType", { length: 255 }).notNull(),
  recordingId: int("recordingId"),
  reportId: int("reportId"),
  scheduleId: int("scheduleId"),
  
  // Trigger data
  triggerData: json("triggerData").$type<{
    recordingName?: string;
    reportName?: string;
    sentiment?: number;
    engagement?: number;
    inclusivity?: number;
    timestamp?: string;
    [key: string]: any;
  }>(),
  
  // Response tracking
  httpStatus: int("httpStatus"),
  responseBody: text("responseBody"),
  errorMessage: text("errorMessage"),
  
  // Retry info
  retryCount: int("retryCount").default(0),
  maxRetries: int("maxRetries").default(3),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ZapierEvent = typeof zapierEvents.$inferSelect;
export type InsertZapierEvent = typeof zapierEvents.$inferInsert;

/**
 * Zap Templates - Pre-built templates for common workflows
 */
export const zapTemplates = mysqlTable("zapTemplates", {
  id: int("id").autoincrement().primaryKey(),
  
  // Template info
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 255 }), // URL to icon
  
  // Integration details
  integrationType: varchar("integrationType", { length: 255 }).notNull(), // 'slack', 'google_drive', 'jira', 'email', etc.
  
  // Template configuration
  config: json("config").$type<{
    webhookEventType: string;
    messageTemplate?: string;
    fieldMappings?: Record<string, string>;
    [key: string]: any;
  }>().notNull(),
  
  // Metadata
  category: varchar("category", { length: 255 }), // 'messaging', 'storage', 'ticketing', 'email'
  popularity: int("popularity").default(0),
  isActive: boolean("isActive").default(true),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ZapTemplate = typeof zapTemplates.$inferSelect;
export type InsertZapTemplate = typeof zapTemplates.$inferInsert;
