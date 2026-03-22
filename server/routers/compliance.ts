import { router, protectedProcedure, adminProcedure } from "../_core/trpc";
import { z } from "zod";
import { ComplianceReportService } from "../services/complianceReportService";
import { RateLimitService } from "../services/rateLimitService";
import { TRPCError } from "@trpc/server";

export const complianceRouter = router({
  /**
   * Generate a compliance report
   */
  generateReport: protectedProcedure
    .input(
      z.object({
        reportType: z.enum(["SOC2", "ISO27001", "GDPR", "HIPAA"]),
        reportPeriod: z.enum(["monthly", "quarterly", "annual"]),
        periodStartDate: z.date(),
        periodEndDate: z.date(),
        distributionList: z.array(z.string().email()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const result = await ComplianceReportService.generateReport(ctx.user.id, input);
        return { success: true, reportId: result[0]?.insertId };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Failed to generate report: ${error}`,
        });
      }
    }),

  /**
   * Get all compliance reports for user
   */
  getReports: protectedProcedure.query(async ({ ctx }) => {
    try {
      return await ComplianceReportService.getReports(ctx.user.id);
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: `Failed to get reports: ${error}`,
      });
    }
  }),

  /**
   * Publish a compliance report (admin only)
   */
  publishReport: adminProcedure
    .input(z.object({ reportId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        await ComplianceReportService.publishReport(input.reportId, ctx.user.id);
        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Failed to publish report: ${error}`,
        });
      }
    }),

  /**
   * Export compliance report
   */
  exportReport: protectedProcedure
    .input(
      z.object({
        reportId: z.number(),
        format: z.enum(["pdf", "html"]),
      })
    )
    .query(async ({ input }) => {
      try {
        const result = await ComplianceReportService.exportReport(input.reportId, input.format);
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Failed to export report: ${error}`,
        });
      }
    }),
});

export const rateLimitRouter = router({
  /**
   * Get rate limit statistics for current user
   */
  getStats: protectedProcedure.query(async ({ ctx }) => {
    try {
      return await RateLimitService.getUserStats(ctx.user.id);
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: `Failed to get stats: ${error}`,
      });
    }
  }),

  /**
   * Get rate limit alerts (admin only)
   */
  getAlerts: adminProcedure
    .input(z.object({ userId: z.number().optional(), limit: z.number().default(50) }))
    .query(async ({ input }) => {
      try {
        return await RateLimitService.getAlerts(input.userId, input.limit);
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Failed to get alerts: ${error}`,
        });
      }
    }),

  /**
   * Initialize default rate limit policies (admin only)
   */
  initializePolicies: adminProcedure.mutation(async () => {
    try {
      return await RateLimitService.initializeDefaultPolicies();
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: `Failed to initialize policies: ${error}`,
      });
    }
  }),

  /**
   * Clear old rate limit logs (admin only)
   */
  clearOldLogs: adminProcedure
    .input(z.object({ olderThanDays: z.number().default(30) }))
    .mutation(async ({ input }) => {
      try {
        return await RateLimitService.clearOldLogs(input.olderThanDays);
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Failed to clear logs: ${error}`,
        });
      }
    }),
});
