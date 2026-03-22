import { int, mysqlTable, text, varchar, json, timestamp, boolean, decimal } from "drizzle-orm/mysql-core";

/**
 * Compliance Reports - SOC2, ISO 27001, GDPR, HIPAA compliance documentation
 */
export const complianceReports = mysqlTable("complianceReports", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),

  // Report info
  reportType: varchar("reportType", { length: 50 }).notNull(), // 'SOC2', 'ISO27001', 'GDPR', 'HIPAA'
  reportPeriod: varchar("reportPeriod", { length: 50 }).notNull(), // 'monthly', 'quarterly', 'annual'
  periodStartDate: timestamp("periodStartDate").notNull(),
  periodEndDate: timestamp("periodEndDate").notNull(),

  // Report content
  executiveSummary: text("executiveSummary"),
  sections: json("sections").$type<
    Array<{
      title: string;
      content: string;
      status: "compliant" | "non-compliant" | "partial";
      findings: string[];
    }>
  >(),

  // Metrics
  metrics: json("metrics").$type<{
    totalRecordingsProcessed?: number;
    totalRecordingsDeleted?: number;
    dataRetentionCompliance?: number; // percentage
    accessControlCompliance?: number;
    encryptionCompliance?: number;
    auditTrailCompleteness?: number;
    incidentsReported?: number;
    incidentsResolved?: number;
  }>(),

  // Audit summary
  auditTrailSummary: json("auditTrailSummary").$type<{
    totalAuditEvents?: number;
    userActions?: number;
    systemActions?: number;
    failedAccessAttempts?: number;
    dataAccessRequests?: number;
    dataExportRequests?: number;
  }>(),

  // Data handling summary
  dataHandlingSummary: json("dataHandlingSummary").$type<{
    totalDataProcessed?: number; // in bytes
    dataEncrypted?: number;
    dataBackedUp?: number;
    dataRetained?: number;
    dataDeleted?: number;
    breachesReported?: number;
  }>(),

  // Certifications
  certifications: json("certifications").$type<string[]>(), // e.g., ['SOC2 Type II', 'ISO 27001']
  certificationStatus: varchar("certificationStatus", { length: 50 }), // 'certified', 'in-progress', 'not-certified'

  // Recommendations
  recommendations: json("recommendations").$type<
    Array<{
      category: string;
      priority: "critical" | "high" | "medium" | "low";
      description: string;
      action: string;
      dueDate?: string;
    }>
  >(),

  // Report status
  status: varchar("status", { length: 50 }).default("draft"), // 'draft', 'review', 'approved', 'published'
  approvedBy: int("approvedBy"),
  approvedAt: timestamp("approvedAt"),

  // Distribution
  distributionList: json("distributionList").$type<string[]>(), // email addresses
  lastSentAt: timestamp("lastSentAt"),

  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ComplianceReport = typeof complianceReports.$inferSelect;
export type InsertComplianceReport = typeof complianceReports.$inferInsert;

/**
 * Rate Limit Tracking - Monitor API usage and enforce limits
 */
export const rateLimitLogs = mysqlTable("rateLimitLogs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  ipAddress: varchar("ipAddress", { length: 45 }).notNull(), // supports IPv6

  // Request info
  endpoint: varchar("endpoint", { length: 255 }).notNull(),
  method: varchar("method", { length: 10 }).notNull(), // GET, POST, etc.
  requestCount: int("requestCount").default(1),

  // Rate limit info
  limitType: varchar("limitType", { length: 50 }).notNull(), // 'per_minute', 'per_hour', 'per_day'
  limitThreshold: int("limitThreshold").notNull(),
  currentCount: int("currentCount").notNull(),
  isLimited: boolean("isLimited").default(false),

  // Response
  statusCode: int("statusCode"),
  responseTime: int("responseTime"), // in milliseconds

  // Window
  windowStartTime: timestamp("windowStartTime").notNull(),
  windowEndTime: timestamp("windowEndTime").notNull(),

  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type RateLimitLog = typeof rateLimitLogs.$inferSelect;
export type InsertRateLimitLog = typeof rateLimitLogs.$inferInsert;

/**
 * Rate Limit Policies - Define rate limits per user/IP
 */
export const rateLimitPolicies = mysqlTable("rateLimitPolicies", {
  id: int("id").autoincrement().primaryKey(),

  // Policy info
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),

  // Limits
  requestsPerMinute: int("requestsPerMinute").default(100),
  requestsPerHour: int("requestsPerHour").default(5000),
  requestsPerDay: int("requestsPerDay").default(50000),

  // Scope
  appliesTo: varchar("appliesTo", { length: 50 }).notNull(), // 'all_users', 'free_tier', 'pro_tier', 'enterprise'
  userIds: json("userIds").$type<number[]>(), // specific users (if applicable)
  ipRanges: json("ipRanges").$type<string[]>(), // specific IP ranges

  // Burst allowance
  allowBurst: boolean("allowBurst").default(false),
  burstMultiplier: decimal("burstMultiplier", { precision: 3, scale: 1 }).default("1.5"), // 1.5x normal limit

  // Enforcement
  isActive: boolean("isActive").default(true),
  enforceStrictly: boolean("enforceStrictly").default(true),

  // Notifications
  notifyOnThreshold: int("notifyOnThreshold").default(80), // notify at 80% usage
  notificationEmails: json("notificationEmails").$type<string[]>(),

  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type RateLimitPolicy = typeof rateLimitPolicies.$inferSelect;
export type InsertRateLimitPolicy = typeof rateLimitPolicies.$inferInsert;

/**
 * Rate Limit Alerts - Track rate limit violations
 */
export const rateLimitAlerts = mysqlTable("rateLimitAlerts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  ipAddress: varchar("ipAddress", { length: 45 }).notNull(),

  // Alert info
  alertType: varchar("alertType", { length: 50 }).notNull(), // 'threshold_exceeded', 'limit_exceeded', 'suspicious_activity'
  severity: varchar("severity", { length: 20 }).notNull(), // 'info', 'warning', 'critical'

  // Details
  endpoint: varchar("endpoint", { length: 255 }),
  requestCount: int("requestCount"),
  limitThreshold: int("limitThreshold"),
  percentageUsed: int("percentageUsed"),

  // Response
  action: varchar("action", { length: 50 }), // 'throttled', 'blocked', 'notified'
  blockDurationSeconds: int("blockDurationSeconds"),

  // Notification
  notificationSent: boolean("notificationSent").default(false),
  sentAt: timestamp("sentAt"),

  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type RateLimitAlert = typeof rateLimitAlerts.$inferSelect;
export type InsertRateLimitAlert = typeof rateLimitAlerts.$inferInsert;
