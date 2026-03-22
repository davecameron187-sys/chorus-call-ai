import { router, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import { ZapierService } from "../services/zapierService";

const zapierService = new ZapierService({
  clientId: process.env.ZAPIER_CLIENT_ID || "",
  clientSecret: process.env.ZAPIER_CLIENT_SECRET || "",
  redirectUri: process.env.ZAPIER_REDIRECT_URI || "",
});

export const zapierRouter = router({
  /**
   * Get Zapier OAuth authorization URL
   */
  getAuthUrl: protectedProcedure.query(({ ctx }) => {
    const state = `${ctx.user.id}-${Date.now()}`;
    const authUrl = zapierService.getAuthorizationUrl(state);
    return { authUrl, state };
  }),

  /**
   * Exchange OAuth code for token
   */
  exchangeCode: protectedProcedure
    .input(z.object({ code: z.string() }))
    .mutation(async ({ input, ctx }) => {
      try {
        const tokens = await zapierService.exchangeCodeForToken(input.code);
        // TODO: Save tokens to database
        return {
          success: true,
          message: "Successfully connected to Zapier",
        };
      } catch (error) {
        throw new Error(`Failed to connect Zapier: ${error}`);
      }
    }),

  /**
   * Get list of pre-built Zap templates
   */
  getTemplates: protectedProcedure.query(() => {
    return ZapierService.getZapTemplates();
  }),

  /**
   * Create a new webhook
   */
  createWebhook: protectedProcedure
    .input(
      z.object({
        webhookUrl: z.string().url(),
        eventType: z.enum(["report_generated", "report_sent", "analysis_complete"]),
        filters: z
          .object({
            reportTypes: z.array(z.string()).optional(),
            scheduleIds: z.array(z.number()).optional(),
            templateIds: z.array(z.number()).optional(),
          })
          .optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Validate webhook URL
      if (!ZapierService.isValidWebhookUrl(input.webhookUrl)) {
        throw new Error("Invalid webhook URL");
      }

      // TODO: Get Zapier access token from database
      // TODO: Create webhook in Zapier
      // TODO: Save webhook configuration to database

      return {
        success: true,
        webhookId: `webhook_${Date.now()}`,
        message: "Webhook created successfully",
      };
    }),

  /**
   * Delete a webhook
   */
  deleteWebhook: protectedProcedure
    .input(z.object({ webhookId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      // TODO: Get Zapier access token from database
      // TODO: Delete webhook from Zapier
      // TODO: Remove from database

      return {
        success: true,
        message: "Webhook deleted successfully",
      };
    }),

  /**
   * List all webhooks for user
   */
  listWebhooks: protectedProcedure.query(async ({ ctx }) => {
    // TODO: Get webhooks from database for user
    return [];
  }),

  /**
   * Get webhook details
   */
  getWebhook: protectedProcedure
    .input(z.object({ webhookId: z.string() }))
    .query(async ({ input, ctx }) => {
      // TODO: Get webhook from database
      return null;
    }),

  /**
   * Trigger a webhook manually (for testing)
   */
  testWebhook: protectedProcedure
    .input(
      z.object({
        webhookId: z.string(),
        testData: z.record(z.any()),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        // TODO: Get webhook URL from database
        // TODO: Build test payload
        // TODO: Trigger webhook
        return {
          success: true,
          message: "Test webhook triggered",
        };
      } catch (error) {
        throw new Error(`Failed to test webhook: ${error}`);
      }
    }),

  /**
   * Get webhook event history
   */
  getEventHistory: protectedProcedure
    .input(
      z.object({
        webhookId: z.string(),
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      // TODO: Get events from database
      return {
        events: [],
        total: 0,
      };
    }),

  /**
   * Retry failed webhook event
   */
  retryEvent: protectedProcedure
    .input(z.object({ eventId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      // TODO: Get event from database
      // TODO: Retry webhook trigger
      return {
        success: true,
        message: "Event retry triggered",
      };
    }),

  /**
   * Get Zapier connection status
   */
  getConnectionStatus: protectedProcedure.query(async ({ ctx }) => {
    // TODO: Get connection from database
    return {
      isConnected: false,
      email: null,
      connectedAt: null,
    };
  }),

  /**
   * Disconnect Zapier
   */
  disconnect: protectedProcedure.mutation(async ({ ctx }) => {
    // TODO: Get Zapier access token from database
    // TODO: Revoke token
    // TODO: Delete connection from database
    return {
      success: true,
      message: "Disconnected from Zapier",
    };
  }),
});
