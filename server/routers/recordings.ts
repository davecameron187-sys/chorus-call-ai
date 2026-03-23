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
 * Process recording: transcribe and analyze sentiment
 * Note: Engagement and inclusivity metrics are mocked for now
 */
async function processRecording(recordingId: number, audioUrl: string) {
  try {
    // Update status to processing
    await updateRecordingStatus(recordingId, "processing");
    console.log(`[Processing] Starting processing for recording ${recordingId}`);

    // Step 1: Transcribe audio
    console.log(`[Processing] Starting transcription for recording ${recordingId}`);
    const transcriptionResult = await transcribeAudio({ audioUrl });
    
    // Check if transcription failed
    if ('error' in transcriptionResult) {
      throw new Error(`Transcription failed: ${transcriptionResult.error}`);
    }

    console.log(`[Processing] Transcription completed for recording ${recordingId}`);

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

    console.log(`[Processing] Sentiment analysis completed for recording ${recordingId}`);

    await createSentimentAnalysis({
      recordingId,
      overallSentiment: sentimentResult.overallSentiment,
      overallScore: sentimentResult.overallScore,
      speakerSentiments: sentimentResult.speakerSentiments as any,
      emotionalIntensity: sentimentResult.emotionalIntensity,
      sentimentTrends: [] as any,
    });

    // Step 3: Create mock engagement heatmap (audio file handling needs implementation)
    console.log(`[Processing] Creating engagement heatmap for recording ${recordingId}`);
    const speakers = transcriptionResult.segments
      .reduce((acc: any, seg: any) => {
        const speakerId = `Speaker ${seg.id || 0}`;
        if (!acc[speakerId]) {
          acc[speakerId] = { totalTime: 0, count: 0 };
        }
        acc[speakerId].totalTime += (seg.end - seg.start);
        acc[speakerId].count += 1;
        return acc;
      }, {});

    const speakerList = Object.entries(speakers).map(([name, data]: any) => ({
      name,
      totalSpeakingTime: data.totalTime,
      speakingPercentage: Math.round((data.totalTime / (transcriptionResult.segments.reduce((sum: number, s: any) => sum + (s.end - s.start), 0) || 1)) * 100),
      interruptions: 0,
    }));

    await createEngagementHeatmap({
      recordingId,
      speakers: speakerList as any,
      speakingTimeline: [] as any,
      silencePeriods: [] as any,
      interruptionPatterns: [] as any,
      engagementScore: 0.8,
      peakEngagementTime: new Date().toISOString(),
    });

    // Step 4: Create mock inclusivity metrics
    console.log(`[Processing] Creating inclusivity metrics for recording ${recordingId}`);
    await createInclusivityMetrics({
      recordingId,
      totalSpeakers: Object.keys(speakers).length,
      speakingTimeDistribution: speakerList as any,
      voiceEquityScore: 0.75,
      interruptionRates: [] as any,
      dominantSpeakers: speakerList.slice(0, 2) as any,
      quietParticipants: speakerList.slice(2) as any,
      inclusivityScore: 0.75,
      recommendations: ["Consider encouraging quieter participants to speak more"] as any,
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
      console.log(`[Upload] Scheduling async processing for recording ${recordingId}`);
      
      // Use setImmediate to ensure this runs after the response is sent
      setImmediate(async () => {
        console.log(`[Upload] Starting async processing for recording ${recordingId}`);
        try {
          await processRecording(recordingId, recordingUrl);
          console.log(`[Upload] Async processing completed for recording ${recordingId}`);
        } catch (error) {
          const msg = error instanceof Error ? error.message : String(error);
          console.error(`[Upload] Error in async processing for recording ${recordingId}: ${msg}`);
        }
      });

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
        throw new Error("Recording not found or access denied");
      }

      const transcription = await getTranscriptionByRecordingId(input.id);
      const sentiment = await getSentimentByRecordingId(input.id);
      const engagement = await getEngagementHeatmapByRecordingId(input.id);
      const inclusivity = await getInclusivityMetricsByRecordingId(input.id);

      return {
        ...recording,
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
        throw new Error("Recording not found or access denied");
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
        throw new Error("Recording not found or access denied");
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
        throw new Error("Recording not found or access denied");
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
        throw new Error("Recording not found or access denied");
      }
      return await getInclusivityMetricsByRecordingId(input.recordingId);
    }),
});
