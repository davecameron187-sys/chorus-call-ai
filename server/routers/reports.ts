import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { ReportGenerationService } from "../services/reportGenerationService";
import { ScheduledReportService } from "../services/scheduledReportService";

export const reportsRouter = router({
  /**
   * Create a new report schedule
   */
  createSchedule: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        frequency: z.enum(["daily", "weekly", "monthly"]),
        dayOfWeek: z.number().optional(),
        dayOfMonth: z.number().optional(),
        timeOfDay: z.string(), // HH:MM format
        recipients: z.array(z.string().email()),
        includeMetrics: z.object({
          sentiment: z.boolean(),
          engagement: z.boolean(),
          inclusivity: z.boolean(),
          speakers: z.boolean(),
        }),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // In production, save to database
      const scheduleId = Math.floor(Math.random() * 10000);

      // Schedule the report
      const nextRun = ScheduledReportService.getNextRunTime(
        input.frequency,
        input.timeOfDay,
        input.dayOfWeek,
        input.dayOfMonth
      );

      ScheduledReportService.scheduleReport(
        scheduleId,
        input.frequency,
        input.timeOfDay,
        input.dayOfWeek,
        input.dayOfMonth
      );

      return {
        success: true,
        scheduleId,
        nextRun,
        message: `Report schedule created successfully. Next run: ${nextRun.toLocaleString()}`,
      };
    }),

  /**
   * Get all report schedules for current user
   */
  getSchedules: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new Error("User not authenticated");
    }

    // In production, fetch from database
    const mockSchedules = [
      {
        id: 1,
        name: "Weekly Sentiment Report",
        frequency: "weekly",
        dayOfWeek: 1,
        timeOfDay: "09:00",
        recipients: ["team@example.com"],
        isActive: true,
        lastRunAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        nextRunAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
      {
        id: 2,
        name: "Monthly Comprehensive Report",
        frequency: "monthly",
        dayOfMonth: 1,
        timeOfDay: "08:00",
        recipients: ["manager@example.com", "team@example.com"],
        isActive: true,
        lastRunAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        nextRunAt: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
      },
    ];

    return mockSchedules;
  }),

  /**
   * Get a specific report schedule
   */
  getSchedule: protectedProcedure
    .input(z.object({ scheduleId: z.number() }))
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // In production, fetch from database
      return {
        id: input.scheduleId,
        name: "Weekly Report",
        frequency: "weekly",
        dayOfWeek: 1,
        timeOfDay: "09:00",
        recipients: ["team@example.com"],
        includeMetrics: {
          sentiment: true,
          engagement: true,
          inclusivity: true,
          speakers: true,
        },
        isActive: true,
        createdAt: new Date(),
      };
    }),

  /**
   * Update a report schedule
   */
  updateSchedule: protectedProcedure
    .input(
      z.object({
        scheduleId: z.number(),
        name: z.string().optional(),
        frequency: z.enum(["daily", "weekly", "monthly"]).optional(),
        dayOfWeek: z.number().optional(),
        dayOfMonth: z.number().optional(),
        timeOfDay: z.string().optional(),
        recipients: z.array(z.string().email()).optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // In production, update database and reschedule
      if (input.frequency && input.timeOfDay) {
        ScheduledReportService.updateSchedule(
          input.scheduleId,
          input.frequency,
          input.timeOfDay,
          input.dayOfWeek,
          input.dayOfMonth
        );
      }

      return {
        success: true,
        message: "Report schedule updated successfully",
      };
    }),

  /**
   * Delete a report schedule
   */
  deleteSchedule: protectedProcedure
    .input(z.object({ scheduleId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // In production, delete from database and unschedule
      ScheduledReportService.unscheduleReport(input.scheduleId);

      return {
        success: true,
        message: "Report schedule deleted successfully",
      };
    }),

  /**
   * Generate and send report immediately
   */
  sendNow: protectedProcedure
    .input(z.object({ scheduleId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      try {
        // Generate report
        const metrics = await ReportGenerationService.generateReport(
          ctx.user.id,
          new Date().toISOString().split("T")[0]
        );

        // Generate formats
        const htmlReport = await ReportGenerationService.generateHTMLReport(metrics);
        const csvReport = await ReportGenerationService.generateCSVReport(metrics);

        // Send email
        const recipients = ["team@example.com"]; // In production, get from schedule
        const sent = await ReportGenerationService.sendReportEmail(recipients, metrics, htmlReport, csvReport);

        return {
          success: sent,
          message: sent ? "Report sent successfully" : "Failed to send report",
          metrics,
        };
      } catch (error) {
        return {
          success: false,
          message: `Error: ${error}`,
        };
      }
    }),

  /**
   * Get report history
   */
  getHistory: protectedProcedure
    .input(
      z.object({
        scheduleId: z.number().optional(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // In production, fetch from database
      const mockHistory = [
        {
          id: 1,
          scheduleId: input.scheduleId || 1,
          reportType: "comprehensive",
          period: "2026-03-15 to 2026-03-21",
          recordingCount: 12,
          sentAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
          status: "sent",
          recipients: 2,
        },
        {
          id: 2,
          scheduleId: input.scheduleId || 1,
          reportType: "comprehensive",
          period: "2026-03-08 to 2026-03-14",
          recordingCount: 10,
          sentAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          status: "sent",
          recipients: 2,
        },
      ];

      return {
        total: mockHistory.length,
        history: mockHistory.slice(input.offset, input.offset + input.limit),
      };
    }),

  /**
   * Get report by ID
   */
  getReport: protectedProcedure
    .input(z.object({ reportId: z.number() }))
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // In production, fetch from database
      const metrics = await ReportGenerationService.generateReport(ctx.user.id, "2026-03-15");

      return {
        id: input.reportId,
        metrics,
        generatedAt: new Date(),
        sentTo: ["team@example.com"],
      };
    }),

  /**
   * Download report as PDF
   */
  downloadPDF: protectedProcedure
    .input(z.object({ reportId: z.number() }))
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // In production, generate PDF and return download URL
      return {
        success: true,
        downloadUrl: `/api/reports/${input.reportId}/download.pdf`,
        filename: `report-${input.reportId}.pdf`,
      };
    }),

  /**
   * Download report as CSV
   */
  downloadCSV: protectedProcedure
    .input(z.object({ reportId: z.number() }))
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // In production, generate CSV and return download URL
      return {
        success: true,
        downloadUrl: `/api/reports/${input.reportId}/download.csv`,
        filename: `report-${input.reportId}.csv`,
      };
    }),
});
