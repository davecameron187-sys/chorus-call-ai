import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { storagePut } from "../storage";
import { createRecording } from "../db";
import { promises as fs } from "fs";
import path from "path";

const SAMPLE_RECORDINGS = [
  {
    name: "Positive Meeting",
    description: "Well-balanced discussion with good engagement from all participants",
    filePath: "/tmp/sample_recordings/sample_1_positive_meeting.wav",
    expectedResults: {
      sentiment: "positive",
      engagementScore: 0.85,
      voiceEquity: 0.82,
      speakers: 3,
    },
  },
  {
    name: "Negative Meeting",
    description: "Low engagement with one dominant speaker and minimal participation",
    filePath: "/tmp/sample_recordings/sample_2_negative_meeting.wav",
    expectedResults: {
      sentiment: "neutral",
      engagementScore: 0.45,
      voiceEquity: 0.35,
      speakers: 2,
    },
  },
  {
    name: "Balanced Discussion",
    description: "Multiple speakers with balanced participation and positive sentiment",
    filePath: "/tmp/sample_recordings/sample_3_balanced_discussion.wav",
    expectedResults: {
      sentiment: "positive",
      engagementScore: 0.75,
      voiceEquity: 0.78,
      speakers: 4,
    },
  },
];

// Samples router for testing AI features
export const samplesRouter = router({
  /**
   * Get list of available sample recordings
   */
  list: publicProcedure.query(async () => {
    return SAMPLE_RECORDINGS.map((sample) => ({
      name: sample.name,
      description: sample.description,
      expectedResults: sample.expectedResults,
    }));
  }),

  /**
   * Load a sample recording for testing
   */
  load: publicProcedure
    .input(
      z.object({
        sampleIndex: z.number().min(0).max(SAMPLE_RECORDINGS.length - 1),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const sample = SAMPLE_RECORDINGS[input.sampleIndex];
      if (!sample) {
        throw new Error("Sample recording not found");
      }

      try {
        // Read the sample file
        const fileBuffer = await fs.readFile(sample.filePath);

        // Generate S3 key
        const timestamp = Date.now();
        const userId = ctx.user.id;
        const fileKey = `recordings/${userId}/${timestamp}-sample-${input.sampleIndex}.wav`;

        // Upload to S3
        const { url } = await storagePut(fileKey, fileBuffer, "audio/wav");

        // Create recording record
        const recording = await createRecording({
          userId,
          fileName: `[SAMPLE] ${sample.name}`,
          fileKey,
          fileUrl: url,
          fileSizeBytes: fileBuffer.length,
          fileFormat: "wav",
          processingStatus: "pending",
        });

        console.log(`[Samples] Loaded sample recording: ${sample.name} (ID: ${recording.id})`);

        return {
          id: recording.id,
          fileName: recording.fileName,
          description: sample.description,
          expectedResults: sample.expectedResults,
          status: recording.processingStatus,
          uploadedAt: recording.uploadedAt,
        };
      } catch (error) {
        console.error(`[Samples] Error loading sample recording:`, error);
        throw new Error("Failed to load sample recording");
      }
    }),
});
