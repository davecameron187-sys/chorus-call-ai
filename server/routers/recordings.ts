import { z } from "zod";
import { publicProcedure, publicProcedure, router } from "../_core/trpc";
import { storagePut } from "../storage";
import {
  createRecording,
  getRecordingById,
  getUserRecordings,
  updateRecordingStatus,
  createTranscription,
  createSentimentAnalysis,
  createEngagementHeatmap,
  createInclusivityMetrics,
  getTranscriptionByRecordingId,
  getSentimentByRecordingId,
  getEngagementHeatmapByRecordingId,
  getInclusivityMetricsByRecordingId,
} from "../db";
import {
  transcribeAudio,
  analyzeSentiment,
  analyzeEngagement,
  calculateInclusivityMetrics,
} from "../services/processingService";
import { promises as fs } from "fs";
import path from "path";
import { spawn } from "child_process";

/**
 * Generate a unique file key for S3
 */
function generateFileKey(userId: number, fileName: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(7);
  const ext = path.extname(fileName);
  return `recordings/${userId}/${timestamp}-${random}${ext}`;
}

/**
 * Download file from URL to temporary location
 */
async function downloadFile(url: string, tempPath: string): Promise<void> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Failed to download file");
  const buffer = await response.arrayBuffer();
  await fs.writeFile(tempPath, Buffer.from(buffer));
}

/**
 * Process recording: transcribe, analyze sentiment, engagement, and inclusivity
 */
async function processRecording(recordingId: number, audioPath: string) {
  try {
    // Update status to processing
    await updateRecordingStatus(recordingId, "processing");

    // Step 1: Transcribe audio
    console.log(`[Processing] Starting transcription for recording ${recordingId}`);
    const transcriptionResult = await transcribeAudio(audioPath);

    // Save transcription
    await createTranscription({
      recordingId,
      fullText: transcriptionResult.text,
      language: transcriptionResult.language,
      confidence: 0.95,
      segments: transcriptionResult.segments as any,
    });

    // Step 2: Analyze sentiment
    console.log(`[Processing] Starting sentiment analysis for recording ${recordingId}`);
    const sentimentResult = await analyzeSentiment(
      transcriptionResult.text,
      transcriptionResult.segments
    );

    await createSentimentAnalysis({
      recordingId,
      overallSentiment: sentimentResult.overallSentiment,
      overallScore: sentimentResult.overallScore,
      speakerSentiments: sentimentResult.speakerSentiments as any,
      emotionalIntensity: sentimentResult.emotionalIntensity,
      sentimentTrends: [] as any,
    });

    // Step 3: Analyze engagement
    console.log(`[Processing] Starting engagement analysis for recording ${recordingId}`);
    const engagementResult = await analyzeEngagement(
      audioPath,
      transcriptionResult.segments
    );

    await createEngagementHeatmap({
      recordingId,
      speakers: engagementResult.speakers as any,
      speakingTimeline: [] as any,
      silencePeriods: [] as any,
      interruptionPatterns: [] as any,
      engagementScore: engagementResult.engagementScore,
      peakEngagementTime: new Date().toISOString(),
    });

    // Step 4: Calculate inclusivity metrics
    console.log(`[Processing] Calculating inclusivity metrics for recording ${recordingId}`);
    const inclusivityResult = await calculateInclusivityMetrics(engagementResult);

    await createInclusivityMetrics({
      recordingId,
      totalSpeakers: inclusivityResult.totalSpeakers,
      speakingTimeDistribution: engagementResult.speakers as any,
      voiceEquityScore: inclusivityResult.voiceEquityScore,
      interruptionRates: [] as any,
      dominantSpeakers: inclusivityResult.dominantSpeakers as any,
      quietParticipants: inclusivityResult.quietParticipants as any,
      inclusivityScore: inclusivityResult.inclusivityScore,
      recommendations: inclusivityResult.recommendations as any,
    });

    // Update status to completed
    await updateRecordingStatus(recordingId, "completed");
    console.log(`[Processing] Completed processing for recording ${recordingId}`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error(`[Processing] Error processing recording ${recordingId}:`, errorMessage);
    await updateRecordingStatus(recordingId, "failed", errorMessage);
  }
}

export const recordingsRouter = router({
  /**
   * Upload a recording file
   */
  upload: publicProcedure
    .input(
      z.object({
        fileName: z.string(),
        fileData: z.string(), // base64 encoded
        fileFormat: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user.id;
      const fileKey = generateFileKey(userId, input.fileName);

      // Decode base64 and upload to S3
      const buffer = Buffer.from(input.fileData, "base64");
      const { url } = await storagePut(fileKey, buffer, `audio/${input.fileFormat}`);

      // Create recording record
      const recording = await createRecording({
        userId,
        fileName: input.fileName,
        fileKey,
        fileUrl: url,
        fileSizeBytes: buffer.length,
        fileFormat: input.fileFormat,
        processingStatus: "pending",
      });

      // Log audit action
      if (ctx.auditLog) {
        await ctx.auditLog("upload", "recording", recording.id, input.fileName, {
          fileSize: buffer.length,
          format: input.fileFormat,
        });
      }

      // Start processing asynchronously (don't wait)
      // In production, this should use a job queue like Bull or RabbitMQ
      setImmediate(async () => {
        try {
          // Download file temporarily
          const tempDir = "/tmp";
          const tempPath = path.join(tempDir, `recording-${recording.id}-${Date.now()}.${input.fileFormat}`);
          
          await downloadFile(url, tempPath);
          
          // Process the recording
          await processRecording(recording.id, tempPath);
          
          // Clean up temp file
          await fs.unlink(tempPath).catch(() => {});
        } catch (error) {
          console.error("Error in async processing:", error);
        }
      });

      return {
        id: recording.id,
        fileName: recording.fileName,
        status: recording.processingStatus,
        uploadedAt: recording.uploadedAt,
      };
    }),

  /**
   * Get recording by ID with all analysis results
   */
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      const recording = await getRecordingById(input.id);
      if (!recording || recording.userId !== ctx.user.id) {
        throw new Error("Recording not found or unauthorized");
      }

      // Get all analysis results
      const transcription = await getTranscriptionByRecordingId(input.id);
      const sentiment = await getSentimentByRecordingId(input.id);
      const engagement = await getEngagementHeatmapByRecordingId(input.id);
      const inclusivity = await getInclusivityMetricsByRecordingId(input.id);

      return {
        recording,
        transcription,
        sentiment,
        engagement,
        inclusivity,
      };
    }),

  /**
   * List all recordings for current user
   */
  list: publicProcedure.query(async ({ ctx }) => {
    return await getUserRecordings(ctx.user.id);
  }),

  /**
   * Get transcription for a recording
   */
  getTranscription: publicProcedure
    .input(z.object({ recordingId: z.number() }))
    .query(async ({ input, ctx }) => {
      const recording = await getRecordingById(input.recordingId);
      if (!recording || recording.userId !== ctx.user.id) {
        throw new Error("Recording not found or unauthorized");
      }
      return await getTranscriptionByRecordingId(input.recordingId);
    }),

  /**
   * Get sentiment analysis for a recording
   */
  getSentiment: publicProcedure
    .input(z.object({ recordingId: z.number() }))
    .query(async ({ input, ctx }) => {
      const recording = await getRecordingById(input.recordingId);
      if (!recording || recording.userId !== ctx.user.id) {
        throw new Error("Recording not found or unauthorized");
      }
      return await getSentimentByRecordingId(input.recordingId);
    }),

  /**
   * Get engagement heatmap for a recording
   */
  getEngagement: publicProcedure
    .input(z.object({ recordingId: z.number() }))
    .query(async ({ input, ctx }) => {
      const recording = await getRecordingById(input.recordingId);
      if (!recording || recording.userId !== ctx.user.id) {
        throw new Error("Recording not found or unauthorized");
      }
      return await getEngagementHeatmapByRecordingId(input.recordingId);
    }),

  /**
   * Get inclusivity metrics for a recording
   */
  getInclusivity: publicProcedure
    .input(z.object({ recordingId: z.number() }))
    .query(async ({ input, ctx }) => {
      const recording = await getRecordingById(input.recordingId);
      if (!recording || recording.userId !== ctx.user.id) {
        throw new Error("Recording not found or unauthorized");
      }
      return await getInclusivityMetricsByRecordingId(input.recordingId);
    }),
});
