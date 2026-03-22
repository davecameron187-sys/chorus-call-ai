import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, json, boolean } from "drizzle-orm/mysql-core";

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
  role: mysqlEnum("role", ["view-only", "editor", "admin"]).default("view-only").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
  operatorType: varchar("operatorType", { length: 50 }),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Recordings table - stores metadata about uploaded audio files
 */
export const recordings = mysqlTable("recordings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileKey: varchar("fileKey", { length: 255 }).notNull(), // S3 key
  fileUrl: text("fileUrl").notNull(), // S3 URL
  fileSizeBytes: int("fileSizeBytes").notNull(),
  fileFormat: varchar("fileFormat", { length: 50 }).notNull(), // mp4, wav, mp3, etc
  duration: decimal("duration", { precision: 10, scale: 2 }), // seconds
  uploadedAt: timestamp("uploadedAt").defaultNow().notNull(),
  processingStatus: mysqlEnum("processingStatus", ["pending", "processing", "completed", "failed"]).default("pending").notNull(),
  processingError: text("processingError"), // error message if processing failed
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Recording = typeof recordings.$inferSelect;
export type InsertRecording = typeof recordings.$inferInsert;

/**
 * Transcription results - stores transcribed text and metadata
 */
export const transcriptions = mysqlTable("transcriptions", {
  id: int("id").autoincrement().primaryKey(),
  recordingId: int("recordingId").notNull(),
  fullText: text("fullText").notNull(), // complete transcription
  language: varchar("language", { length: 10 }).notNull(), // ISO 639-1 code
  confidence: decimal("confidence", { precision: 3, scale: 2 }), // 0-1 confidence score
  segments: json("segments"), // array of {start, end, text, speaker}
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Transcription = typeof transcriptions.$inferSelect;
export type InsertTranscription = typeof transcriptions.$inferInsert;

/**
 * Sentiment analysis results
 */
export const sentimentAnalysis = mysqlTable("sentimentAnalysis", {
  id: int("id").autoincrement().primaryKey(),
  recordingId: int("recordingId").notNull(),
  overallSentiment: varchar("overallSentiment", { length: 20 }).notNull(), // positive, negative, neutral
  overallScore: decimal("overallScore", { precision: 3, scale: 2 }).notNull(), // -1 to 1
  speakerSentiments: json("speakerSentiments"), // array of {speaker, sentiment, score, segments}
  sentimentTrends: json("sentimentTrends"), // array of {timestamp, sentiment, score}
  emotionalIntensity: decimal("emotionalIntensity", { precision: 3, scale: 2 }), // 0-1
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SentimentAnalysis = typeof sentimentAnalysis.$inferSelect;
export type InsertSentimentAnalysis = typeof sentimentAnalysis.$inferInsert;

/**
 * Engagement heatmap data
 */
export const engagementHeatmaps = mysqlTable("engagementHeatmaps", {
  id: int("id").autoincrement().primaryKey(),
  recordingId: int("recordingId").notNull(),
  speakers: json("speakers"), // array of {name, totalSpeakingTime, speakingPercentage, interruptions}
  speakingTimeline: json("speakingTimeline"), // array of {timestamp, speaker, isActive}
  silencePeriods: json("silencePeriods"), // array of {start, end, duration}
  interruptionPatterns: json("interruptionPatterns"), // array of {timestamp, interrupter, interrupted}
  engagementScore: decimal("engagementScore", { precision: 3, scale: 2 }), // 0-1
  peakEngagementTime: varchar("peakEngagementTime", { length: 50 }), // timestamp of highest engagement
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EngagementHeatmap = typeof engagementHeatmaps.$inferSelect;
export type InsertEngagementHeatmap = typeof engagementHeatmaps.$inferInsert;

/**
 * Inclusivity metrics
 */
export const inclusivityMetrics = mysqlTable("inclusivityMetrics", {
  id: int("id").autoincrement().primaryKey(),
  recordingId: int("recordingId").notNull(),
  totalSpeakers: int("totalSpeakers").notNull(),
  speakingTimeDistribution: json("speakingTimeDistribution"), // array of {speaker, percentage}
  voiceEquityScore: decimal("voiceEquityScore", { precision: 3, scale: 2 }).notNull(), // 0-1 (1 = perfectly equal)
  interruptionRates: json("interruptionRates"), // array of {speaker, interruptionCount, rate}
  dominantSpeakers: json("dominantSpeakers"), // array of speakers taking >40% speaking time
  quietParticipants: json("quietParticipants"), // array of speakers with <10% speaking time
  inclusivityScore: decimal("inclusivityScore", { precision: 3, scale: 2 }).notNull(), // 0-1 (1 = highly inclusive)
  recommendations: json("recommendations"), // array of suggestions to improve inclusivity
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type InclusivityMetrics = typeof inclusivityMetrics.$inferSelect;
export type InsertInclusivityMetrics = typeof inclusivityMetrics.$inferInsert;
/**
 * Audit log for tracking operator actions
 */
export const auditLogs = mysqlTable("auditLogs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  action: varchar("action", { length: 50 }).notNull(),
  resourceType: varchar("resourceType", { length: 50 }).notNull(),
  resourceId: int("resourceId"),
  resourceName: varchar("resourceName", { length: 255 }),
  details: json("details"),
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  status: mysqlEnum("status", ["success", "failure"]).default("success").notNull(),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;

export type UserRole = "view-only" | "editor" | "admin";

/**
 * Notifications table for real-time alerts
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  operatorId: int("operatorId").notNull(),
  actionType: varchar("actionType", { length: 50 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  resourceType: varchar("resourceType", { length: 50 }),
  resourceId: int("resourceId"),
  severity: mysqlEnum("severity", ["info", "warning", "critical"]).default("info").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Operator performance metrics table
 */
export const operatorMetrics = mysqlTable("operatorMetrics", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  date: timestamp("date").defaultNow().notNull(),
  recordingsProcessed: int("recordingsProcessed").default(0).notNull(),
  totalProcessingTime: int("totalProcessingTime").default(0).notNull(), // in seconds
  averageProcessingTime: decimal("averageProcessingTime", { precision: 10, scale: 2 }).default("0").notNull(), // in seconds
  successRate: decimal("successRate", { precision: 5, scale: 2 }).default("100").notNull(), // percentage
  failedRecordings: int("failedRecordings").default(0).notNull(),
  averageFileSize: decimal("averageFileSize", { precision: 15, scale: 2 }).default("0").notNull(), // in bytes
  uploadCount: int("uploadCount").default(0).notNull(),
  downloadCount: int("downloadCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type OperatorMetrics = typeof operatorMetrics.$inferSelect;
export type InsertOperatorMetrics = typeof operatorMetrics.$inferInsert;

/**
 * Scheduled reports table
 */
export const scheduledReports = mysqlTable("scheduledReports", {
  id: int("id").autoincrement().primaryKey(),
  adminUserId: int("adminUserId").notNull(),
  reportType: varchar("reportType", { length: 50 }).notNull(), // "compliance", "performance", "audit"
  frequency: varchar("frequency", { length: 20 }).notNull(), // "daily", "weekly", "monthly"
  recipientEmails: text("recipientEmails").notNull(), // JSON array of emails
  lastSentAt: timestamp("lastSentAt"),
  nextSendAt: timestamp("nextSendAt").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ScheduledReport = typeof scheduledReports.$inferSelect;
export type InsertScheduledReport = typeof scheduledReports.$inferInsert;


/**
 * Webhook configurations for Slack/Teams notifications
 */
export const webhookConfigs = mysqlTable("webhookConfigs", {
  id: int("id").autoincrement().primaryKey(),
  adminUserId: int("adminUserId").notNull(),
  platform: varchar("platform", { length: 20 }).notNull(), // "slack", "teams"
  webhookUrl: text("webhookUrl").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  isActive: boolean("isActive").default(true).notNull(),
  testMessageSent: boolean("testMessageSent").default(false).notNull(),
  lastUsedAt: timestamp("lastUsedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type WebhookConfig = typeof webhookConfigs.$inferSelect;
export type InsertWebhookConfig = typeof webhookConfigs.$inferInsert;

/**
 * Custom report templates with branding
 */
export const reportTemplates = mysqlTable("reportTemplates", {
  id: int("id").autoincrement().primaryKey(),
  adminUserId: int("adminUserId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  companyName: varchar("companyName", { length: 255 }),
  companyLogo: text("companyLogo"), // URL to logo image
  primaryColor: varchar("primaryColor", { length: 7 }).default("#3b82f6"), // hex color
  secondaryColor: varchar("secondaryColor", { length: 7 }).default("#1f2937"),
  footerText: text("footerText"),
  includeCharts: boolean("includeCharts").default(true).notNull(),
  includeSummary: boolean("includeSummary").default(true).notNull(),
  includeOperatorDetails: boolean("includeOperatorDetails").default(true).notNull(),
  isDefault: boolean("isDefault").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ReportTemplate = typeof reportTemplates.$inferSelect;
export type InsertReportTemplate = typeof reportTemplates.$inferInsert;

/**
 * Anomaly detection thresholds and baselines
 */
export const anomalyThresholds = mysqlTable("anomalyThresholds", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  metricType: varchar("metricType", { length: 50 }).notNull(), // "successRate", "processingTime", "uploadCount"
  baselineValue: decimal("baselineValue", { precision: 15, scale: 2 }).notNull(),
  deviationThreshold: decimal("deviationThreshold", { precision: 5, scale: 2 }).default("20").notNull(), // percentage
  alertEnabled: boolean("alertEnabled").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AnomalyThreshold = typeof anomalyThresholds.$inferSelect;
export type InsertAnomalyThreshold = typeof anomalyThresholds.$inferInsert;

/**
 * Anomaly detection alerts
 */
export const anomalyAlerts = mysqlTable("anomalyAlerts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  metricType: varchar("metricType", { length: 50 }).notNull(),
  currentValue: decimal("currentValue", { precision: 15, scale: 2 }).notNull(),
  baselineValue: decimal("baselineValue", { precision: 15, scale: 2 }).notNull(),
  deviationPercentage: decimal("deviationPercentage", { precision: 5, scale: 2 }).notNull(),
  severity: varchar("severity", { length: 20 }).default("medium").notNull(), // "low", "medium", "high"
  isResolved: boolean("isResolved").default(false).notNull(),
  resolvedAt: timestamp("resolvedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AnomalyAlert = typeof anomalyAlerts.$inferSelect;
export type InsertAnomalyAlert = typeof anomalyAlerts.$inferInsert;
