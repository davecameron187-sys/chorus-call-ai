import { int, mysqlTable, text, varchar, json, timestamp, boolean, decimal } from "drizzle-orm/mysql-core";

/**
 * Retention Policies - Define auto-deletion rules for recordings
 */
export const retentionPolicies = mysqlTable("retentionPolicies", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  
  // Policy info
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  
  // Deletion criteria
  retentionDays: int("retentionDays").notNull(), // Delete after N days
  
  // Filter conditions
  filters: json("filters").$type<{
    recordingTypes?: string[]; // 'meeting', 'training', 'call', etc.
    statuses?: string[]; // 'analyzed', 'pending', 'failed'
    minAge?: number; // Minimum age in days before deletion
    maxAge?: number; // Maximum age in days
    tags?: string[];
    minSentiment?: number;
    maxSentiment?: number;
  }>(),
  
  // Notification settings
  notifyDaysBefore: int("notifyDaysBefore").default(7), // Send alert N days before deletion
  notificationEmails: json("notificationEmails").$type<string[]>(),
  
  // Scheduling
  scheduleType: varchar("scheduleType", { length: 50 }).default("daily"), // 'daily', 'weekly', 'monthly'
  scheduleTime: varchar("scheduleTime", { length: 10 }), // HH:MM format
  scheduleDay: varchar("scheduleDay", { length: 20 }), // For weekly/monthly (e.g., 'Monday', '15')
  
  // Status
  isActive: boolean("isActive").default(true),
  isPaused: boolean("isPaused").default(false),
  
  // Tracking
  lastRunAt: timestamp("lastRunAt"),
  nextRunAt: timestamp("nextRunAt"),
  recordingsDeletedCount: int("recordingsDeletedCount").default(0),
  
  // Compliance
  requiresApproval: boolean("requiresApproval").default(false),
  approvalStatus: varchar("approvalStatus", { length: 50 }), // 'pending', 'approved', 'rejected'
  approvedBy: int("approvedBy"),
  approvedAt: timestamp("approvedAt"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type RetentionPolicy = typeof retentionPolicies.$inferSelect;
export type InsertRetentionPolicy = typeof retentionPolicies.$inferInsert;

/**
 * Deletion Audit Log - Track all deletions for compliance
 */
export const deletionAuditLog = mysqlTable("deletionAuditLog", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  policyId: int("policyId").notNull(),
  
  // Deletion details
  recordingId: int("recordingId").notNull(),
  recordingName: varchar("recordingName", { length: 255 }),
  recordingSize: decimal("recordingSize", { precision: 15, scale: 2 }), // in bytes
  recordingAge: int("recordingAge"), // age in days at time of deletion
  
  // Deletion info
  deletionReason: text("deletionReason"),
  deletionType: varchar("deletionType", { length: 50 }), // 'auto', 'manual', 'compliance'
  
  // Metadata
  recordingMetadata: json("recordingMetadata").$type<{
    sentiment?: number;
    engagement?: number;
    inclusivity?: number;
    speakers?: number;
    duration?: number;
    createdAt?: string;
  }>(),
  
  // Approval tracking
  approvedBy: int("approvedBy"),
  approvalReason: text("approvalReason"),
  
  // Compliance
  complianceReason: varchar("complianceReason", { length: 255 }), // e.g., 'GDPR', 'HIPAA', 'retention_policy'
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type DeletionAuditLog = typeof deletionAuditLog.$inferSelect;
export type InsertDeletionAuditLog = typeof deletionAuditLog.$inferInsert;

/**
 * Retention Notifications - Track compliance notifications sent
 */
export const retentionNotifications = mysqlTable("retentionNotifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  policyId: int("policyId").notNull(),
  recordingId: int("recordingId").notNull(),
  
  // Notification details
  notificationType: varchar("notificationType", { length: 50 }).notNull(), // 'pre_deletion', 'deletion_complete', 'policy_triggered'
  message: text("message"),
  
  // Delivery
  recipientEmail: varchar("recipientEmail", { length: 255 }).notNull(),
  sentAt: timestamp("sentAt").defaultNow(),
  isRead: boolean("isRead").default(false),
  readAt: timestamp("readAt"),
  
  // Metadata
  scheduledDeletionDate: timestamp("scheduledDeletionDate"),
  daysUntilDeletion: int("daysUntilDeletion"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type RetentionNotification = typeof retentionNotifications.$inferSelect;
export type InsertRetentionNotification = typeof retentionNotifications.$inferInsert;

/**
 * Retention Dry Runs - Preview what will be deleted
 */
export const retentionDryRuns = mysqlTable("retentionDryRuns", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  policyId: int("policyId").notNull(),
  
  // Dry run details
  recordingsToDelete: int("recordingsToDelete").default(0),
  totalSizeToDelete: decimal("totalSizeToDelete", { precision: 15, scale: 2 }), // in bytes
  
  // Affected recordings
  affectedRecordings: json("affectedRecordings").$type<
    Array<{
      id: number;
      name: string;
      size: number;
      age: number;
      createdAt: string;
    }>
  >(),
  
  // Execution status
  status: varchar("status", { length: 50 }).default("pending"), // 'pending', 'approved', 'executed', 'cancelled'
  approvedBy: int("approvedBy"),
  approvedAt: timestamp("approvedAt"),
  executedAt: timestamp("executedAt"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type RetentionDryRun = typeof retentionDryRuns.$inferSelect;
export type InsertRetentionDryRun = typeof retentionDryRuns.$inferInsert;

/**
 * Retention Logs - Track policy executions
 */
export const retentionLogs = mysqlTable("retentionLogs", {
  id: int("id").autoincrement().primaryKey(),
  policyId: int("policyId").notNull(),
  
  // Execution details
  executionTime: timestamp("executionTime").defaultNow(),
  status: varchar("status", { length: 50 }).notNull(), // 'success', 'failed', 'partial'
  
  // Results
  recordingsProcessed: int("recordingsProcessed").default(0),
  recordingsDeleted: int("recordingsDeleted").default(0),
  recordingsFailed: int("recordingsFailed").default(0),
  totalSizeDeleted: decimal("totalSizeDeleted", { precision: 15, scale: 2 }), // in bytes
  
  // Error tracking
  errorMessage: text("errorMessage"),
  failedRecordings: json("failedRecordings").$type<
    Array<{
      id: number;
      name: string;
      error: string;
    }>
  >(),
  
  // Duration
  executionDurationMs: int("executionDurationMs"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type RetentionLog = typeof retentionLogs.$inferSelect;
export type InsertRetentionLog = typeof retentionLogs.$inferInsert;
