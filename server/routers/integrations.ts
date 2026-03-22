import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { sendSlackNotification, sendTeamsNotification, validateSlackWebhook, validateTeamsWebhook } from "../services/slackTeamsService";

export const integrationsRouter = router({
  /**
   * Configure Slack integration
   */
  configureSlack: protectedProcedure
    .input(
      z.object({
        webhookUrl: z.string().url(),
        enabled: z.boolean().default(true),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // Validate webhook URL
      const isValid = await validateSlackWebhook(input.webhookUrl);
      if (!isValid) {
        throw new Error("Slack webhook validation failed. Please check the URL.");
      }

      console.log(`[Integration] Slack configured for user ${ctx.user.id}`);

      return {
        success: true,
        platform: "slack",
        enabled: input.enabled,
      };
    }),

  /**
   * Configure Teams integration
   */
  configureTeams: protectedProcedure
    .input(
      z.object({
        webhookUrl: z.string().url(),
        enabled: z.boolean().default(true),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // Validate webhook URL
      const isValid = await validateTeamsWebhook(input.webhookUrl);
      if (!isValid) {
        throw new Error("Teams webhook validation failed. Please check the URL.");
      }

      console.log(`[Integration] Teams configured for user ${ctx.user.id}`);

      return {
        success: true,
        platform: "teams",
        enabled: input.enabled,
      };
    }),

  /**
   * Send test notification to Slack
   */
  testSlack: protectedProcedure
    .input(
      z.object({
        webhookUrl: z.string().url(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      const testAnalysis = {
        sentimentScore: 0.85,
        engagementScore: 0.72,
        inclusivityScore: 0.91,
      };

      const success = await sendSlackNotification(input.webhookUrl, "Test Recording", testAnalysis);

      return {
        success,
        message: success ? "Test notification sent successfully" : "Failed to send test notification",
      };
    }),

  /**
   * Send test notification to Teams
   */
  testTeams: protectedProcedure
    .input(
      z.object({
        webhookUrl: z.string().url(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      const testAnalysis = {
        sentimentScore: 0.85,
        engagementScore: 0.72,
        inclusivityScore: 0.91,
      };

      const success = await sendTeamsNotification(input.webhookUrl, "Test Recording", testAnalysis);

      return {
        success,
        message: success ? "Test notification sent successfully" : "Failed to send test notification",
      };
    }),

  /**
   * Get integration status
   */
  getStatus: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new Error("User not authenticated");
    }

    // In a real implementation, fetch from database
    return {
      slack: {
        enabled: false,
        configured: false,
        lastSent: null,
      },
      teams: {
        enabled: false,
        configured: false,
        lastSent: null,
      },
    };
  }),
});
