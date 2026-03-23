import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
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
  checkDuplicateRecording,
} from "../db";
import {
  analyzeSentiment,
  analyzeEngagement,
  calculateInclusivityMetrics,
} from "../services/processingService";
import { transcribeAudio } from "../_core/voiceTranscription";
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
async function processRecording(recordingId: number, audioUrl: string) {
  try {
    // Update status to processing
    await updateRecordingStatus(recordingId, "processing");

    // Step 1: Transcribe audio
    console.log(`[Processing] Starting transcription for recording ${recordingId}`);
    const transcriptionResult = await transcribeAudio({ audioUrl });
    
    // Check if transcription failed
    if ('error' in transcriptionResult) {
      throw new Error(`Transcription failed: ${transcriptionResult.error}`);
    }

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
      audioUrl,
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
  upload: protectedProcedure
    .input(
      z.object({
        fileName: z.string(),
        fileData: z.string(), // base64 encoded
        fileFormat: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }
      const userId = ctx.user.id;
      
      // Decode base64 to check file size
      const buffer = Buffer.from(input.fileData, "base64");
      const fileSizeBytes = buffer.length;
      const fileFormat = input.fileFormat.toLowerCase();
      
      // Check for duplicate file
      const duplicate = await checkDuplicateRecording(userId, input.fileName, fileSizeBytes);
      if (duplicate) {
        throw new Error(`Duplicate file already uploaded: "${input.fileName}" (${(fileSizeBytes / 1024 / 1024).toFixed(2)}MB)`);
      }
      
      const fileKey = generateFileKey(userId, input.fileName);

      // Upload to S3
      const { url } = await storagePut(fileKey, buffer, `audio/${fileFormat}`);

      // Create recording record
      let recording;
      try {
        recording = await createRecording({
          userId,
          fileName: input.fileName,
          fileKey,
          fileUrl: url,
          fileSizeBytes: fileSizeBytes,
          fileFormat: fileFormat,
          processingStatus: "pending",
        });
        console.log("[Upload] Recording created:", recording?.id);
      } catch (dbError) {
        console.error("[Upload] Failed to create recording:", dbError);
        throw new Error("Failed to create recording in database");
      }

      if (!recording || !recording.id) {
        throw new Error("Recording created but has no ID");
      }

      // Capture values before async callback to avoid scope issues
      const recordingId = recording.id;
      const recordingUrl = url;

      // Start processing asynchronously (don't wait)
      // In production, this should use a job queue like Bull or RabbitMQ
      setTimeout(async () => {
        try {
          console.log(`[Upload] Starting async processing for recording ${recordingId}`);
          await processRecording(recordingId, recordingUrl);
        } catch (error) {
          console.error(`[Upload] Error in async processing for recording ${recordingId}:`, error);
        }
      }, 100);

      return {
        id: recordingId,
        fileName: recording.fileName,
        status: "pending",
        uploadedAt: recording.uploadedAt,
      };
    }),

  /**
   * Get recording by ID with all analysis results
   */
  getById: protectedProcedure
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
  list: protectedProcedure.query(async ({ ctx }) => {
    return await getUserRecordings(ctx.user.id);
  }),

  /**
   * Get transcription for a recording
   */
  getTranscription: protectedProcedure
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
  getSentiment: protectedProcedure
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
  getEngagement: protectedProcedure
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
  getInclusivity: protectedProcedure
    .input(z.object({ recordingId: z.number() }))
    .query(async ({ input, ctx }) => {
      const recording = await getRecordingById(input.recordingId);
      if (!recording || recording.userId !== ctx.user.id) {
        throw new Error("Recording not found or unauthorized");
      }
      return await getInclusivityMetricsByRecordingId(input.recordingId);
    }),
});
