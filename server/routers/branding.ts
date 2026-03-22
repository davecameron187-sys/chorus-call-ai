import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { BrandingConfig } from "../services/brandingService";

export const brandingRouter = router({
  /**
   * Get user's branding configuration
   */
  getConfig: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new Error("User not authenticated");
    }

    // In a real implementation, fetch from database
    return {
      userId: ctx.user.id,
      companyName: "ChorusCall.ai",
      companyLogo: undefined,
      primaryColor: "#667eea",
      secondaryColor: "#764ba2",
      emailFooter: "© 2026 ChorusCall.ai. All rights reserved.",
      emailSignature: "The ChorusCall.ai Team",
    } as BrandingConfig;
  }),

  /**
   * Update branding configuration
   */
  updateConfig: protectedProcedure
    .input(
      z.object({
        companyName: z.string().optional(),
        companyLogo: z.string().optional(),
        primaryColor: z.string().regex(/^#[0-9A-F]{6}$/i),
        secondaryColor: z.string().regex(/^#[0-9A-F]{6}$/i),
        emailFooter: z.string().optional(),
        emailSignature: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // In a real implementation, save to database
      const updated: BrandingConfig = {
        userId: ctx.user.id,
        companyName: input.companyName || "ChorusCall.ai",
        companyLogo: input.companyLogo,
        primaryColor: input.primaryColor,
        secondaryColor: input.secondaryColor,
        emailFooter: input.emailFooter || "© 2026 ChorusCall.ai. All rights reserved.",
        emailSignature: input.emailSignature || "The ChorusCall.ai Team",
      };

      console.log(`[Branding] Updated config for user ${ctx.user.id}`);
      return updated;
    }),

  /**
   * Upload company logo
   */
  uploadLogo: protectedProcedure
    .input(
      z.object({
        base64: z.string(),
        filename: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // In a real implementation, upload to S3
      const logoUrl = `https://cdn.choruscall.ai/logos/${ctx.user.id}/${input.filename}`;
      console.log(`[Branding] Logo uploaded for user ${ctx.user.id}: ${logoUrl}`);

      return {
        success: true,
        logoUrl,
      };
    }),

  /**
   * Preview branded email
   */
  previewEmail: protectedProcedure
    .input(
      z.object({
        emailType: z.enum(["completion", "batch"]),
        recordingName: z.string().optional(),
        sentimentScore: z.number().optional(),
        engagementScore: z.number().optional(),
        inclusivityScore: z.number().optional(),
        totalRecordings: z.number().optional(),
        completedRecordings: z.number().optional(),
        failedRecordings: z.number().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // Generate preview HTML based on email type
      const previewHtml =
        input.emailType === "completion"
          ? `<h2>Recording: ${input.recordingName}</h2><p>Sentiment: ${(input.sentimentScore! * 100).toFixed(1)}%</p>`
          : `<h2>Batch Complete: ${input.totalRecordings} recordings</h2><p>Completed: ${input.completedRecordings}</p>`;

      return {
        html: previewHtml,
      };
    }),
});
