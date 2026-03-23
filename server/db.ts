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
  if (!db) return undefined;
  const rows = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return rows[0];
}

// Recording queries
export async function createRecording(recording: InsertRecording): Promise<Recording> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  try {
    const result = await db.insert(recordings).values(recording);
    
    // Get the inserted ID - try different approaches for compatibility
    let id: number | undefined;
    
    if (result.insertId) {
      id = typeof result.insertId === 'bigint' ? Number(result.insertId) : result.insertId as number;
    }
    
    if (!id) {
      // Fallback: query the most recent record for this user
      const rows = await db.select()
        .from(recordings)
        .where(eq(recordings.userId, recording.userId))
        .orderBy(desc(recordings.uploadedAt))
        .limit(1);
      
      if (rows[0]) {
        return rows[0];
      }
      throw new Error("Failed to retrieve inserted recording");
    }
    
    // Query by ID
    const rows = await db.select().from(recordings).where(eq(recordings.id, id)).limit(1);
    if (!rows[0]) {
      throw new Error(`Recording with ID ${id} not found after insertion`);
    }
    return rows[0];
  } catch (error) {
    console.error("[DB] Error creating recording:", error);
    throw error;
  }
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

export async function checkDuplicateRecording(userId: number, fileName: string, fileSizeBytes: number): Promise<Recording | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  // Check if a recording with the same filename and size already exists for this user
  // This is a simple duplicate detection based on filename and file size
  const rows = await db.select()
    .from(recordings)
    .where(
      and(
        eq(recordings.userId, userId),
        eq(recordings.fileName, fileName),
        eq(recordings.fileSizeBytes, fileSizeBytes)
      )
    )
    .limit(1);
  
  return rows[0];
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
export async function createEngagementHeatmap(engagement: InsertEngagementHeatmap) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(engagementHeatmaps).values(engagement);
}

export async function getEngagementHeatmapByRecordingId(recordingId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(engagementHeatmaps).where(eq(engagementHeatmaps.recordingId, recordingId)).limit(1);
  return rows[0];
}

// Inclusivity metrics queries
export async function createInclusivityMetrics(inclusivity: InsertInclusivityMetrics) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(inclusivityMetrics).values(inclusivity);
}

export async function getInclusivityMetricsByRecordingId(recordingId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(inclusivityMetrics).where(eq(inclusivityMetrics.recordingId, recordingId)).limit(1);
  return rows[0];
}

// Audit log queries
export async function createAuditLog(auditLog: InsertAuditLog) {
  const db = await getDb();
  if (!db) return undefined;
  return await db.insert(auditLogs).values(auditLog);
}

export async function getAuditLogs(operatorId?: number, limit: number = 100) {
  const db = await getDb();
  if (!db) return [];
  
  let query = db.select().from(auditLogs);
  
  if (operatorId) {
    query = query.where(eq(auditLogs.operatorId, operatorId)) as any;
  }
  
  return await (query as any).orderBy(desc(auditLogs.createdAt)).limit(limit);
}

// Notification queries
export async function createNotification(notification: InsertNotification) {
  const db = await getDb();
  if (!db) return undefined;
  return await db.insert(notifications).values(notification);
}

export async function getNotifications(limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(notifications).orderBy(desc(notifications.createdAt)).limit(limit);
}

export async function getAdminNotifications(userId: number, unreadOnly?: boolean) {
  const db = await getDb();
  if (!db) return [];
  
  let query = db.select().from(notifications);
  
  if (unreadOnly) {
    query = query.where(eq(notifications.isRead, false)) as any;
  }
  
  return await (query as any).orderBy(desc(notifications.createdAt)).limit(50);
}

export async function markNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, notificationId));
}

export async function markAllNotificationsAsRead(userId: number) {
  const db = await getDb();
  if (!db) return;
  // Mark all notifications as read for this user
  await db.update(notifications).set({ isRead: true }).where(eq(notifications.userId, userId));
}

// Operator metrics queries
export async function createOperatorMetrics(metrics: InsertOperatorMetrics) {
  const db = await getDb();
  if (!db) return undefined;
  return await db.insert(operatorMetrics).values(metrics);
}

export async function getOperatorMetrics(operatorId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(operatorMetrics).where(eq(operatorMetrics.operatorId, operatorId));
}

// Scheduled reports queries
export async function createScheduledReport(report: InsertScheduledReport) {
  const db = await getDb();
  if (!db) return undefined;
  return await db.insert(scheduledReports).values(report);
}

export async function getScheduledReports() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(scheduledReports);
}
