import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { validateWebhookUrl } from "../services/webhookService";

export const webhooksRouter = router({
  /**
   * Register a new webhook
   */
  register: publicProcedure
    .input(
      z.object({
        url: z.string().url(),
        events: z.array(z.enum(["recording.completed", "recording.failed", "batch.completed"])),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // Validate webhook URL
      const isValid = await validateWebhookUrl(input.url);
      if (!isValid) {
        throw new Error("Webhook URL validation failed. Please ensure the URL is accessible and returns a 2xx status.");
      }

      // In a real implementation, save to database
      const webhookId = `webhook_${Date.now()}`;
      console.log(`[Webhook] Registered webhook ${webhookId} for user ${ctx.user.id}`);

      return {
        id: webhookId,
        userId: ctx.user.id,
        url: input.url,
        events: input.events,
        active: true,
        createdAt: new Date(),
        failureCount: 0,
      };
    }),

  /**
   * List all webhooks for user
   */
  list: publicProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new Error("User not authenticated");
    }

    // In a real implementation, fetch from database
    return [
      {
        id: "webhook_001",
        userId: ctx.user.id,
        url: "https://example.com/webhooks/choruscall",
        events: ["recording.completed", "batch.completed"],
        active: true,
        createdAt: new Date(),
        lastTriggeredAt: new Date(),
        failureCount: 0,
      },
    ];
  }),

  /**
   * Delete a webhook
   */
  delete: publicProcedure
    .input(
      z.object({
        webhookId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      console.log(`[Webhook] Deleted webhook ${input.webhookId} for user ${ctx.user.id}`);

      return {
        success: true,
      };
    }),

  /**
   * Toggle webhook active status
   */
  toggle: publicProcedure
    .input(
      z.object({
        webhookId: z.string(),
        active: z.boolean(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      console.log(`[Webhook] Toggled webhook ${input.webhookId} to ${input.active ? "active" : "inactive"}`);

      return {
        success: true,
        active: input.active,
      };
    }),

  /**
   * Get webhook delivery history
   */
  getHistory: publicProcedure
    .input(
      z.object({
        webhookId: z.string(),
        limit: z.number().default(10),
      })
    )
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // In a real implementation, fetch from database
      return [
        {
          id: "delivery_001",
          webhookId: input.webhookId,
          eventType: "recording.completed",
          status: "success",
          statusCode: 200,
          timestamp: new Date(),
          responseTime: 245,
        },
        {
          id: "delivery_002",
          webhookId: input.webhookId,
          eventType: "batch.completed",
          status: "success",
          statusCode: 200,
          timestamp: new Date(),
          responseTime: 312,
        },
      ];
    }),
});
