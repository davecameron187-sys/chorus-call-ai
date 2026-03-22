import { getDb } from "../db";
import { retentionPolicies, deletionAuditLog, retentionNotifications, retentionLogs } from "../../drizzle/schema-retention";
import { recordings } from "../../drizzle/schema";
import { eq, and, lte, gte, inArray } from "drizzle-orm";

/**
 * Retention Policy Service
 * Handles auto-deletion of recordings based on configured policies
 */

export interface RetentionPolicyConfig {
  name: string;
  description?: string;
  retentionDays: number;
  filters?: {
    recordingTypes?: string[];
    statuses?: string[];
    minAge?: number;
    maxAge?: number;
    tags?: string[];
    minSentiment?: number;
    maxSentiment?: number;
  };
  notifyDaysBefore?: number;
  notificationEmails?: string[];
  scheduleType?: "daily" | "weekly" | "monthly";
  scheduleTime?: string;
  scheduleDay?: string;
}

export class RetentionPolicyService {
  /**
   * Create a new retention policy
   */
  static async createPolicy(userId: number, config: RetentionPolicyConfig) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      const result = await db.insert(retentionPolicies).values({
        userId,
        name: config.name,
        description: config.description,
        retentionDays: config.retentionDays,
        filters: config.filters,
        notifyDaysBefore: config.notifyDaysBefore || 7,
        notificationEmails: config.notificationEmails,
        scheduleType: config.scheduleType || "daily",
        scheduleTime: config.scheduleTime || "02:00",
        scheduleDay: config.scheduleDay,
        isActive: true,
      });

      return result;
    } catch (error) {
      throw new Error(`Failed to create retention policy: ${error}`);
    }
  }

  /**
   * Get all policies for a user
   */
  static async getPolicies(userId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      return await db.select().from(retentionPolicies).where(eq(retentionPolicies.userId, userId));
    } catch (error) {
      throw new Error(`Failed to get retention policies: ${error}`);
    }
  }

  /**
   * Execute a retention policy (dry run or actual)
   */
  static async executePolicy(policyId: number, isDryRun: boolean = true) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      const policy = await db.select().from(retentionPolicies).where(eq(retentionPolicies.id, policyId)).limit(1);
      if (!policy.length) throw new Error("Policy not found");

      const policyData = policy[0];
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - policyData.retentionDays);

      // Find recordings to delete
      const recordingsToDelete = await db
        .select()
        .from(recordings)
        .where(
          and(
            lte(recordings.createdAt, cutoffDate),
            policyData.filters?.recordingTypes
              ? inArray(recordings.type, policyData.filters.recordingTypes)
              : undefined
          )
        );

      const totalSize = recordingsToDelete.reduce((sum, r) => sum + (r.fileSize || 0), 0);

      if (isDryRun) {
        // Return preview of what would be deleted
        return {
          isDryRun: true,
          recordingsToDelete: recordingsToDelete.length,
          totalSizeToDelete: totalSize,
          recordings: recordingsToDelete.map((r) => ({
            id: r.id,
            name: r.name,
            size: r.fileSize,
            age: Math.floor((Date.now() - r.createdAt.getTime()) / (1000 * 60 * 60 * 24)),
            createdAt: r.createdAt.toISOString(),
          })),
        };
      } else {
        // Execute actual deletion
        const startTime = Date.now();
        let deletedCount = 0;
        let failedCount = 0;
        const failedRecordings: Array<{ id: number; name: string; error: string }> = [];

        for (const recording of recordingsToDelete) {
          try {
            // Delete from S3 (if implemented)
            // await deleteFromS3(recording.s3Key);

            // Delete from database
            await db.delete(recordings).where(eq(recordings.id, recording.id));

            // Log deletion
            await db.insert(deletionAuditLog).values({
              userId: policyData.userId,
              policyId,
              recordingId: recording.id,
              recordingName: recording.name,
              recordingSize: recording.fileSize,
              recordingAge: Math.floor((Date.now() - recording.createdAt.getTime()) / (1000 * 60 * 60 * 24)),
              deletionReason: `Retention policy: ${policyData.name}`,
              deletionType: "auto",
              complianceReason: "retention_policy",
            });

            deletedCount++;
          } catch (error) {
            failedCount++;
            failedRecordings.push({
              id: recording.id,
              name: recording.name,
              error: String(error),
            });
          }
        }

        const executionDuration = Date.now() - startTime;

        // Log execution
        await db.insert(retentionLogs).values({
          policyId,
          status: failedCount === 0 ? "success" : failedCount === recordingsToDelete.length ? "failed" : "partial",
          recordingsProcessed: recordingsToDelete.length,
          recordingsDeleted: deletedCount,
          recordingsFailed: failedCount,
          totalSizeDeleted: deletedCount * (totalSize / recordingsToDelete.length),
          failedRecordings: failedRecordings.length > 0 ? failedRecordings : undefined,
          executionDurationMs: executionDuration,
        });

        // Update policy
        await db
          .update(retentionPolicies)
          .set({
            lastRunAt: new Date(),
            recordingsDeletedCount: (policyData.recordingsDeletedCount || 0) + deletedCount,
          })
          .where(eq(retentionPolicies.id, policyId));

        return {
          isDryRun: false,
          recordingsProcessed: recordingsToDelete.length,
          recordingsDeleted: deletedCount,
          recordingsFailed: failedCount,
          totalSizeDeleted: deletedCount * (totalSize / recordingsToDelete.length),
          executionDurationMs: executionDuration,
        };
      }
    } catch (error) {
      throw new Error(`Failed to execute retention policy: ${error}`);
    }
  }

  /**
   * Send pre-deletion notifications
   */
  static async sendPreDeletionNotifications(policyId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      const policy = await db.select().from(retentionPolicies).where(eq(retentionPolicies.id, policyId)).limit(1);
      if (!policy.length) throw new Error("Policy not found");

      const policyData = policy[0];
      const notifyDate = new Date();
      notifyDate.setDate(notifyDate.getDate() - (policyData.retentionDays - (policyData.notifyDaysBefore || 7)));

      // Find recordings that will be deleted soon
      const recordingsToNotify = await db
        .select()
        .from(recordings)
        .where(
          and(
            gte(recordings.createdAt, notifyDate),
            lte(recordings.createdAt, new Date())
          )
        );

      // Send notifications
      for (const email of policyData.notificationEmails || []) {
        await db.insert(retentionNotifications).values({
          userId: policyData.userId,
          policyId,
          recordingId: recordingsToNotify[0]?.id || 0,
          notificationType: "pre_deletion",
          message: `${recordingsToNotify.length} recordings will be deleted in ${policyData.notifyDaysBefore || 7} days per policy: ${policyData.name}`,
          recipientEmail: email,
          scheduledDeletionDate: new Date(Date.now() + (policyData.notifyDaysBefore || 7) * 24 * 60 * 60 * 1000),
          daysUntilDeletion: policyData.notifyDaysBefore || 7,
        });

        // TODO: Send email notification
      }

      return {
        notificationsSent: (policyData.notificationEmails || []).length,
        recordingsAffected: recordingsToNotify.length,
      };
    } catch (error) {
      throw new Error(`Failed to send pre-deletion notifications: ${error}`);
    }
  }

  /**
   * Get deletion audit log
   */
  static async getDeletionAuditLog(userId: number, limit: number = 100, offset: number = 0) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      const logs = await db
        .select()
        .from(deletionAuditLog)
        .where(eq(deletionAuditLog.userId, userId))
        .limit(limit)
        .offset(offset);

      return logs;
    } catch (error) {
      throw new Error(`Failed to get deletion audit log: ${error}`);
    }
  }

  /**
   * Pause a retention policy
   */
  static async pausePolicy(policyId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      await db.update(retentionPolicies).set({ isPaused: true }).where(eq(retentionPolicies.id, policyId));
      return { success: true };
    } catch (error) {
      throw new Error(`Failed to pause retention policy: ${error}`);
    }
  }

  /**
   * Resume a retention policy
   */
  static async resumePolicy(policyId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      await db.update(retentionPolicies).set({ isPaused: false }).where(eq(retentionPolicies.id, policyId));
      return { success: true };
    } catch (error) {
      throw new Error(`Failed to resume retention policy: ${error}`);
    }
  }

  /**
   * Delete a retention policy
   */
  static async deletePolicy(policyId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      await db.delete(retentionPolicies).where(eq(retentionPolicies.id, policyId));
      return { success: true };
    } catch (error) {
      throw new Error(`Failed to delete retention policy: ${error}`);
    }
  }

  /**
   * Get retention statistics
   */
  static async getRetentionStats(userId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      const policies = await db.select().from(retentionPolicies).where(eq(retentionPolicies.userId, userId));

      const totalRecordingsDeleted = policies.reduce((sum, p) => sum + (p.recordingsDeletedCount || 0), 0);

      const auditLogs = await db
        .select()
        .from(deletionAuditLog)
        .where(eq(deletionAuditLog.userId, userId));

      const totalSizeDeleted = auditLogs.reduce((sum, log) => sum + (Number(log.recordingSize) || 0), 0);

      return {
        activePolicies: policies.filter((p) => p.isActive && !p.isPaused).length,
        totalPolicies: policies.length,
        totalRecordingsDeleted,
        totalSizeDeleted,
        lastDeletionDate: auditLogs[0]?.createdAt || null,
      };
    } catch (error) {
      throw new Error(`Failed to get retention statistics: ${error}`);
    }
  }
}
