import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { AuditLogService, createAuditEntry } from "../services/auditLogService";

export const auditLogRouter = router({
  /**
   * Get all audit logs (admin only)
   */
  getLogs: protectedProcedure
    .input(
      z.object({
        action: z.string().optional(),
        resourceType: z.string().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        limit: z.number().default(100),
      })
    )
    .query(async ({ input, ctx }) => {
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new Error("Admin access required");
      }

      const logs = await AuditLogService.getAllLogs({
        action: input.action,
        resourceType: input.resourceType,
        startDate: input.startDate,
        endDate: input.endDate,
      });

      return logs.slice(0, input.limit);
    }),

  /**
   * Get user's own audit logs
   */
  getMyLogs: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(50),
      })
    )
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      return await AuditLogService.getUserLogs(ctx.user.id, input.limit);
    }),

  /**
   * Get logs for a specific resource
   */
  getResourceLogs: protectedProcedure
    .input(
      z.object({
        resourceType: z.string(),
        resourceId: z.string(),
      })
    )
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      return await AuditLogService.getResourceLogs(input.resourceType, input.resourceId);
    }),

  /**
   * Export audit logs as CSV (admin only)
   */
  exportLogs: protectedProcedure
    .input(
      z.object({
        action: z.string().optional(),
        resourceType: z.string().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new Error("Admin access required");
      }

      const csv = await AuditLogService.exportLogsAsCSV({
        action: input.action,
        resourceType: input.resourceType,
        startDate: input.startDate,
        endDate: input.endDate,
      });

      return {
        success: true,
        csv,
        filename: `audit-logs-${new Date().toISOString().split("T")[0]}.csv`,
      };
    }),

  /**
   * Get audit log statistics (admin only)
   */
  getStatistics: protectedProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
      })
    )
    .query(async ({ input, ctx }) => {
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new Error("Admin access required");
      }

      return await AuditLogService.getStatistics(input.startDate, input.endDate);
    }),

  /**
   * Enforce retention policy (admin only)
   */
  enforceRetention: protectedProcedure
    .input(
      z.object({
        retentionDays: z.number().default(365),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new Error("Admin access required");
      }

      const deletedCount = await AuditLogService.enforceRetention(input.retentionDays);

      // Log this action
      await AuditLogService.logEvent(
        createAuditEntry(ctx.user.id, "delete", "settings", "retention-policy", {
          retentionDays: input.retentionDays,
          deletedCount,
        })
      );

      return {
        success: true,
        deletedCount,
      };
    }),
});
