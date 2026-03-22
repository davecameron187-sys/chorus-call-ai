import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, recordings, Recording, InsertRecording, transcriptions, InsertTranscription, sentimentAnalysis, InsertSentimentAnalysis, engagementHeatmaps, InsertEngagementHeatmap, inclusivityMetrics, InsertInclusivityMetrics } from "../drizzle/schema";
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
