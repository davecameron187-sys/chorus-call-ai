import { publicProcedure, router } from "../_core/trpc";
import { z } from "zod";
import * as db from "../db";
import { getAuditLogs, getAdminNotifications, markNotificationAsRead, markAllNotificationsAsRead } from "../db";
import { exportAuditLogsToCSV, generateAuditHTMLReport } from "../services/auditExportService";
import { TRPCError } from "@trpc/server";

export const adminRouter = router({
  /**
   * Get notifications for current admin user
   */
  getNotifications: publicProcedure
    .input(z.object({ unreadOnly: z.boolean().optional() }))
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({ code: "UNAUTHORIZED" });
      }

      return await getAdminNotifications(ctx.user.id, input.unreadOnly);
    }),

  /**
   * Mark notification as read
   */
  markNotificationAsRead: publicProcedure
    .input(z.object({ notificationId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({ code: "UNAUTHORIZED" });
      }

      await markNotificationAsRead(input.notificationId);
      return { success: true };
    }),

  /**
   * Mark all notifications as read
   */
  markAllNotificationsAsRead: publicProcedure.mutation(async ({ ctx }) => {
    if (!ctx.user) {
      throw new TRPCError({ code: "UNAUTHORIZED" });
    }

    await markAllNotificationsAsRead(ctx.user.id);
    return { success: true };
  }),

  /**
   * Get audit logs with optional filters
   */
  getAuditLogs: publicProcedure
    .input(
      z.object({
        userId: z.number().optional(),
        action: z.string().optional(),
        resourceType: z.string().optional(),
        limit: z.number().optional().default(50),
        offset: z.number().optional().default(0),
      })
    )
    .query(async ({ input }) => {
      return await getAuditLogs({
        userId: input.userId,
        action: input.action,
        resourceType: input.resourceType,
        limit: input.limit,
        offset: input.offset,
      });
    }),

  /**
   * Export audit logs as CSV
   */
  exportAuditLogsCSV: publicProcedure
    .input(
      z.object({
        userId: z.number().optional(),
        action: z.string().optional(),
        resourceType: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      const auditLogs = await getAuditLogs({
        userId: input.userId,
        action: input.action,
        resourceType: input.resourceType,
        limit: 10000,
      });

      const csv = exportAuditLogsToCSV(auditLogs);
      return {
        data: csv,
        filename: `audit-logs-${new Date().toISOString().split("T")[0]}.csv`,
      };
    }),

  /**
   * Export audit logs as HTML report
   */
  exportAuditLogsHTML: publicProcedure
    .input(
      z.object({
        userId: z.number().optional(),
        operatorName: z.string().optional().default("All Operators"),
      })
    )
    .query(async ({ input }) => {
      const auditLogs = await getAuditLogs({
        userId: input.userId,
        limit: 10000,
      });

      const html = generateAuditHTMLReport(auditLogs, input.operatorName);
      return {
        data: html,
        filename: `audit-report-${input.operatorName.replace(/\s+/g, "-")}-${new Date().toISOString().split("T")[0]}.html`,
      };
    }),

  /**
   * Get operator activity summary
   */
  getOperatorPerformanceMetrics: publicProcedure
    .input(z.object({ userId: z.number(), days: z.number().optional().default(7) }))
    .query(async ({ input }) => {
      return await db.getOperatorPerformanceMetrics(input.userId, input.days);
    }),

  /**
   * Get all operators (for admin dashboard)
   */
  getAllOperators: publicProcedure.query(async () => {
    // This would query the users table for all operators
    // For now, returning mock data
    return [
      { id: 1, name: "Graham", email: "graham@chorusai.demo", role: "editor" },
      { id: 2, name: "Judith", email: "judith@chorusai.demo", role: "editor" },
      { id: 3, name: "Irene", email: "irene@chorusai.demo", role: "editor" },
      { id: 4, name: "Denae", email: "denae@chorusai.demo", role: "editor" },
    ];
  }),

  /**
   * Update operator role
   */
  updateOperatorRole: publicProcedure
    .input(
      z.object({
        operatorId: z.number(),
        newRole: z.enum(["view-only", "editor", "admin"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can update operator roles",
        });
      }

      // Update user role in database
      // This would be implemented with db.updateUserRole()
      return { success: true, operatorId: input.operatorId, newRole: input.newRole };
    }),
});
