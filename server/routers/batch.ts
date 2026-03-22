import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { storagePut } from "../storage";
import { sendBatchProcessingNotification } from "../services/emailService";

export const batchRouter = router({
  /**
   * Upload multiple recordings for batch processing
   */
  uploadBatch: protectedProcedure
    .input(
      z.object({
        files: z.array(
          z.object({
            name: z.string(),
            size: z.number(),
            base64: z.string(),
          })
        ),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      const uploadedFiles = [];

      for (const file of input.files) {
        try {
          // Validate file size (max 100MB per file)
          if (file.size > 100 * 1024 * 1024) {
            uploadedFiles.push({
              name: file.name,
              success: false,
              error: "File exceeds 100MB limit",
            });
            continue;
          }

          // Upload to S3
          const buffer = Buffer.from(file.base64, "base64");
          const fileKey = `batch/${ctx.user.id}/${Date.now()}-${file.name}`;
          const { url } = await storagePut(fileKey, buffer, "audio/mpeg");

          uploadedFiles.push({
            name: file.name,
            success: true,
            url,
            size: file.size,
          });
        } catch (error) {
          uploadedFiles.push({
            name: file.name,
            success: false,
            error: error instanceof Error ? error.message : "Upload failed",
          });
        }
      }

      // Count results
      const successCount = uploadedFiles.filter((f) => f.success).length;
      const failureCount = uploadedFiles.filter((f) => !f.success).length;

      // Send notification
      if (ctx.user.email) {
        await sendBatchProcessingNotification(ctx.user.email, input.files.length, successCount, failureCount);
      }

      return {
        totalFiles: input.files.length,
        successCount,
        failureCount,
        files: uploadedFiles,
      };
    }),

  /**
   * Get batch processing status
   */
  getBatchStatus: protectedProcedure
    .input(
      z.object({
        batchId: z.string(),
      })
    )
    .query(async ({ input }) => {
      // In a real implementation, fetch batch status from DB
      return {
        batchId: input.batchId,
        totalRecordings: 5,
        completed: 3,
        processing: 1,
        failed: 1,
        progress: 60,
      };
    }),

  /**
   * Get all user's batches
   */
  listBatches: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new Error("User not authenticated");
    }

    // In a real implementation, fetch batches from DB
    return [
      {
        batchId: "batch-001",
        uploadedAt: new Date(),
        totalRecordings: 5,
        completed: 5,
        processing: 0,
        failed: 0,
        progress: 100,
      },
      {
        batchId: "batch-002",
        uploadedAt: new Date(),
        totalRecordings: 3,
        completed: 2,
        processing: 1,
        failed: 0,
        progress: 67,
      },
    ];
  }),
});
