import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json } from "drizzle-orm/mysql-core";

/**
 * Report Schedule Configuration
 * Stores scheduled report delivery settings
 */
export const reportSchedules = mysqlTable("report_schedules", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  
  // Schedule configuration
  frequency: mysqlEnum("frequency", ["daily", "weekly", "monthly"]).notNull(),
  dayOfWeek: int("dayOfWeek"), // 0-6 for weekly (0=Sunday)
  dayOfMonth: int("dayOfMonth"), // 1-31 for monthly
  timeOfDay: varchar("timeOfDay", { length: 5 }).notNull(), // HH:MM format
  
  // Report content
  includeMetrics: json("includeMetrics").default(JSON.stringify({
    sentiment: true,
    engagement: true,
    inclusivity: true,
    speakers: true,
  })),
  
  // Recipients
  recipients: json("recipients").notNull(), // Array of email addresses
  
  // Filters
  recordingFilters: json("recordingFilters").default(JSON.stringify({
    minDuration: 0,
    maxDuration: null,
    status: "completed",
  })),
  
  // Status
  isActive: int("isActive").default(1).notNull(),
  lastRunAt: timestamp("lastRunAt"),
  nextRunAt: timestamp("nextRunAt"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * Report History
 * Tracks all sent reports
 */
export const reportHistory = mysqlTable("report_history", {
  id: int("id").autoincrement().primaryKey(),
  scheduleId: int("scheduleId").notNull(),
  userId: int("userId").notNull(),
  
  // Report details
  reportType: mysqlEnum("reportType", ["sentiment", "engagement", "inclusivity", "comprehensive"]).notNull(),
  period: varchar("period", { length: 50 }).notNull(), // "2026-03-22" or "2026-W12" or "2026-03"
  
  // Content
  metrics: json("metrics").notNull(), // Aggregated metrics
  recordingCount: int("recordingCount").notNull(),
  
  // Delivery
  recipients: json("recipients").notNull(),
  sentAt: timestamp("sentAt").notNull(),
  status: mysqlEnum("status", ["sent", "failed", "pending"]).notNull(),
  errorMessage: text("errorMessage"),
  
  // File storage
  pdfUrl: varchar("pdfUrl", { length: 512 }),
  csvUrl: varchar("csvUrl", { length: 512 }),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/**
 * Report Templates
 * Pre-built report templates for customization
 */
export const reportTemplates = mysqlTable("report_templates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  
  // Template configuration
  layout: mysqlEnum("layout", ["summary", "detailed", "executive"]).notNull(),
  sections: json("sections").notNull(), // Array of section names
  
  // Styling
  brandColor: varchar("brandColor", { length: 7 }).default("#0891b2"), // Cyan
  logoUrl: varchar("logoUrl", { length: 512 }),
  companyName: varchar("companyName", { length: 255 }),
  
  isDefault: int("isDefault").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ReportSchedule = typeof reportSchedules.$inferSelect;
export type InsertReportSchedule = typeof reportSchedules.$inferInsert;

export type ReportHistory = typeof reportHistory.$inferSelect;
export type InsertReportHistory = typeof reportHistory.$inferInsert;

export type ReportTemplate = typeof reportTemplates.$inferSelect;
export type InsertReportTemplate = typeof reportTemplates.$inferInsert;
