import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { RetentionPolicyService } from "../services/retentionPolicyService";

export const retentionRouter = router({
  /**
   * Create a new retention policy
   */
  createPolicy: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        retentionDays: z.number().min(1),
        filters: z
          .object({
            recordingTypes: z.array(z.string()).optional(),
            statuses: z.array(z.string()).optional(),
            minAge: z.number().optional(),
            maxAge: z.number().optional(),
            tags: z.array(z.string()).optional(),
            minSentiment: z.number().optional(),
            maxSentiment: z.number().optional(),
          })
          .optional(),
        notifyDaysBefore: z.number().optional(),
        notificationEmails: z.array(z.string().email()).optional(),
        scheduleType: z.enum(["daily", "weekly", "monthly"]).optional(),
        scheduleTime: z.string().optional(),
        scheduleDay: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await RetentionPolicyService.createPolicy(ctx.user.id, input);
    }),

  /**
   * Get all retention policies for user
   */
  getPolicies: protectedProcedure.query(async ({ ctx }) => {
    return await RetentionPolicyService.getPolicies(ctx.user.id);
  }),

  /**
   * Execute a retention policy (dry run)
   */
  dryRunPolicy: protectedProcedure
    .input(z.object({ policyId: z.number() }))
    .mutation(async ({ input }) => {
      return await RetentionPolicyService.executePolicy(input.policyId, true);
    }),

  /**
   * Execute a retention policy (actual deletion)
   */
  executePolicy: protectedProcedure
    .input(z.object({ policyId: z.number() }))
    .mutation(async ({ input }) => {
      return await RetentionPolicyService.executePolicy(input.policyId, false);
    }),

  /**
   * Send pre-deletion notifications
   */
  sendNotifications: protectedProcedure
    .input(z.object({ policyId: z.number() }))
    .mutation(async ({ input }) => {
      return await RetentionPolicyService.sendPreDeletionNotifications(input.policyId);
    }),

  /**
   * Get deletion audit log
   */
  getAuditLog: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(100),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      return await RetentionPolicyService.getDeletionAuditLog(ctx.user.id, input.limit, input.offset);
    }),

  /**
   * Pause a retention policy
   */
  pausePolicy: protectedProcedure
    .input(z.object({ policyId: z.number() }))
    .mutation(async ({ input }) => {
      return await RetentionPolicyService.pausePolicy(input.policyId);
    }),

  /**
   * Resume a retention policy
   */
  resumePolicy: protectedProcedure
    .input(z.object({ policyId: z.number() }))
    .mutation(async ({ input }) => {
      return await RetentionPolicyService.resumePolicy(input.policyId);
    }),

  /**
   * Delete a retention policy
   */
  deletePolicy: protectedProcedure
    .input(z.object({ policyId: z.number() }))
    .mutation(async ({ input }) => {
      return await RetentionPolicyService.deletePolicy(input.policyId);
    }),

  /**
   * Get retention statistics
   */
  getStats: protectedProcedure.query(async ({ ctx }) => {
    return await RetentionPolicyService.getRetentionStats(ctx.user.id);
  }),
});
