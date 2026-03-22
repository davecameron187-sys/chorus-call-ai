import { eq, desc, gte, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, recordings, Recording, InsertRecording, transcriptions, InsertTranscription, sentimentAnalysis, InsertSentimentAnalysis, engagementHeatmaps, InsertEngagementHeatmap, inclusivityMetrics, InsertInclusivityMetrics, auditLogs, InsertAuditLog, notifications, InsertNotification, operatorMetrics, InsertOperatorMetrics, scheduledReports, InsertScheduledReport } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Recording queries
export async function createRecording(recording: InsertRecording): Promise<Recording> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(recordings).values(recording);
  const id = result.insertId as number;
  const rows = await db.select().from(recordings).where(eq(recordings.id, id)).limit(1);
  return rows[0]!;
}

export async function getRecordingById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(recordings).where(eq(recordings.id, id)).limit(1);
  return rows[0];
}

export async function getUserRecordings(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(recordings).where(eq(recordings.userId, userId));
}

export async function updateRecordingStatus(id: number, status: string, error?: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(recordings).set({
    processingStatus: status as any,
    processingError: error,
    completedAt: status === 'completed' ? new Date() : undefined,
  }).where(eq(recordings.id, id));
}

// Transcription queries
export async function createTranscription(transcription: InsertTranscription) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(transcriptions).values(transcription);
}

export async function getTranscriptionByRecordingId(recordingId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(transcriptions).where(eq(transcriptions.recordingId, recordingId)).limit(1);
  return rows[0];
}

// Sentiment analysis queries
export async function createSentimentAnalysis(sentiment: InsertSentimentAnalysis) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(sentimentAnalysis).values(sentiment);
}

export async function getSentimentByRecordingId(recordingId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(sentimentAnalysis).where(eq(sentimentAnalysis.recordingId, recordingId)).limit(1);
  return rows[0];
}

// Engagement heatmap queries
export async function createEngagementHeatmap(heatmap: InsertEngagementHeatmap) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(engagementHeatmaps).values(heatmap);
}

export async function getEngagementHeatmapByRecordingId(recordingId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(engagementHeatmaps).where(eq(engagementHeatmaps.recordingId, recordingId)).limit(1);
  return rows[0];
}

// Inclusivity metrics queries
export async function createInclusivityMetrics(metrics: InsertInclusivityMetrics) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(inclusivityMetrics).values(metrics);
}

export async function getInclusivityMetricsByRecordingId(recordingId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(inclusivityMetrics).where(eq(inclusivityMetrics.recordingId, recordingId)).limit(1);
  return rows[0];
}

// Audit log queries
export async function logAuditAction(auditData: {
  userId: number;
  action: string;
  resourceType: string;
  resourceId?: number;
  resourceName?: string;
  details?: any;
  ipAddress?: string;
  userAgent?: string;
  status: "success" | "failure";
  errorMessage?: string;
}) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot log audit: database not available");
    return;
  }

  try {
    await db.insert(auditLogs).values({
      userId: auditData.userId,
      action: auditData.action,
      resourceType: auditData.resourceType,
      resourceId: auditData.resourceId,
      resourceName: auditData.resourceName,
      details: auditData.details,
      ipAddress: auditData.ipAddress,
      userAgent: auditData.userAgent,
      status: auditData.status,
      errorMessage: auditData.errorMessage,
    });
  } catch (error) {
    console.error("[Database] Failed to log audit action:", error);
  }
}

export async function getAuditLogs(filters?: {
  userId?: number;
  action?: string;
  resourceType?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(auditLogs);

  if (filters?.userId) {
    query = query.where(eq(auditLogs.userId, filters.userId));
  }
  if (filters?.action) {
    query = query.where(eq(auditLogs.action, filters.action));
  }
  if (filters?.resourceType) {
    query = query.where(eq(auditLogs.resourceType, filters.resourceType));
  }

  // Add ordering and pagination
  query = query.orderBy(desc(auditLogs.createdAt));
  if (filters?.limit) {
    query = query.limit(filters.limit);
  }
  if (filters?.offset) {
    query = query.offset(filters.offset);
  }

  return await query;
}

export async function getOperatorActivitySummary(userId: number, days: number = 7) {
  const db = await getDb();
  if (!db) return null;

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const logs = await db
    .select()
    .from(auditLogs)
    .where(and(eq(auditLogs.userId, userId), gte(auditLogs.createdAt, startDate)));

  const actionCounts: Record<string, number> = {};
  let successCount = 0;
  let failureCount = 0;

  logs.forEach((log) => {
    actionCounts[log.action] = (actionCounts[log.action] || 0) + 1;
    if (log.status === "success") successCount++;
    else failureCount++;
  });

  return {
    totalActions: logs.length,
    successCount,
    failureCount,
    actionCounts,
    lastActivity: logs[0]?.createdAt,
  };
}

// Notification queries
export async function createNotification(notification: InsertNotification) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create notification: database not available");
    return;
  }

  try {
    await db.insert(notifications).values(notification);
  } catch (error) {
    console.error("[Database] Failed to create notification:", error);
  }
}

export async function getAdminNotifications(adminUserId: number, unreadOnly: boolean = false) {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(notifications).where(eq(notifications.userId, adminUserId));

  if (unreadOnly) {
    query = query.where(eq(notifications.isRead, false));
  }

  return await query.orderBy(desc(notifications.createdAt)).limit(50);
}

export async function markNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) return;

  await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, notificationId));
}

export async function markAllNotificationsAsRead(adminUserId: number) {
  const db = await getDb();
  if (!db) return;

  await db.update(notifications).set({ isRead: true }).where(eq(notifications.userId, adminUserId));
}


// Operator metrics queries
export async function upsertOperatorMetrics(userId: number, metrics: Partial<InsertOperatorMetrics>) {
  const db = await getDb();
  if (!db) return;

  try {
    // For now, just insert new metrics
    await db.insert(operatorMetrics).values({
      userId,
      ...metrics,
    } as InsertOperatorMetrics);
  } catch (error) {
    console.error("[Database] Failed to upsert operator metrics:", error);
  }
}

export async function getOperatorMetricsForPeriod(userId: number, days: number = 7) {
  const db = await getDb();
  if (!db) return [];

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  return await db
    .select()
    .from(operatorMetrics)
    .where(and(eq(operatorMetrics.userId, userId), gte(operatorMetrics.date, startDate)))
    .orderBy(desc(operatorMetrics.date));
}

export async function getOperatorPerformanceMetrics(userId: number, days: number = 7) {
  const metrics = await getOperatorMetricsForPeriod(userId, days);

  if (metrics.length === 0) {
    return {
      totalRecordings: 0,
      averageProcessingTime: 0,
      successRate: 100,
      failedRecordings: 0,
      totalUploads: 0,
      totalDownloads: 0,
    };
  }

  const totalRecordings = metrics.reduce((sum, m) => sum + (m.recordingsProcessed || 0), 0);
  const totalProcessingTime = metrics.reduce((sum, m) => sum + (m.totalProcessingTime || 0), 0);
  const averageProcessingTime = totalRecordings > 0 ? totalProcessingTime / totalRecordings : 0;
  const avgSuccessRate =
    metrics.reduce((sum, m) => sum + parseFloat(m.successRate?.toString() || "100"), 0) / metrics.length;
  const failedRecordings = metrics.reduce((sum, m) => sum + (m.failedRecordings || 0), 0);
  const totalUploads = metrics.reduce((sum, m) => sum + (m.uploadCount || 0), 0);
  const totalDownloads = metrics.reduce((sum, m) => sum + (m.downloadCount || 0), 0);

  return {
    totalRecordings,
    averageProcessingTime: Math.round(averageProcessingTime),
    successRate: Math.round(avgSuccessRate * 100) / 100,
    failedRecordings,
    totalUploads,
    totalDownloads,
  };
}

// Scheduled reports queries
export async function createScheduledReport(report: InsertScheduledReport) {
  const db = await getDb();
  if (!db) return;

  try {
    await db.insert(scheduledReports).values(report);
  } catch (error) {
    console.error("[Database] Failed to create scheduled report:", error);
  }
}

export async function getScheduledReports(adminUserId?: number) {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(scheduledReports).where(eq(scheduledReports.isActive, true));

  if (adminUserId) {
    query = query.where(eq(scheduledReports.adminUserId, adminUserId));
  }

  return await query.orderBy(desc(scheduledReports.nextSendAt));
}

export async function updateScheduledReportSentTime(reportId: number) {
  const db = await getDb();
  if (!db) return;

  const now = new Date();
  const nextSendAt = new Date(now);
  nextSendAt.setDate(nextSendAt.getDate() + 7); // Default to weekly

  await db
    .update(scheduledReports)
    .set({
      lastSentAt: now,
      nextSendAt,
    })
    .where(eq(scheduledReports.id, reportId));
}
