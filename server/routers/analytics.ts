import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { generateAnalyticsReport, generatePDFReport } from "../services/analyticsService";

export const analyticsRouter = router({
  /**
   * Get analytics dashboard data
   */
  getDashboard: protectedProcedure
    .input(
      z.object({
        timeRange: z.enum(["7days", "30days", "90days", "all"]).default("30days"),
      })
    )
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // In production, fetch recordings from database filtered by user and time range
      const mockRecordings = [
        {
          id: 1,
          name: "Q1 Planning Meeting",
          status: "completed",
          analysis: {
            sentimentScore: 0.85,
            engagementScore: 0.72,
            inclusivityScore: 0.91,
          },
        },
        {
          id: 2,
          name: "Team Standup",
          status: "completed",
          analysis: {
            sentimentScore: 0.78,
            engagementScore: 0.68,
            inclusivityScore: 0.85,
          },
        },
        {
          id: 3,
          name: "Client Presentation",
          status: "completed",
          analysis: {
            sentimentScore: 0.92,
            engagementScore: 0.88,
            inclusivityScore: 0.79,
          },
        },
      ];

      const analytics = await generateAnalyticsReport(mockRecordings);
      return analytics;
    }),

  /**
   * Get sentiment trend data
   */
  getSentimentTrend: protectedProcedure
    .input(
      z.object({
        days: z.number().default(30),
      })
    )
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // In production, fetch from database
      return {
        data: Array.from({ length: input.days }, (_, i) => ({
          date: new Date(Date.now() - (input.days - i) * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          score: 0.7 + Math.random() * 0.2,
        })),
      };
    }),

  /**
   * Get engagement trend data
   */
  getEngagementTrend: protectedProcedure
    .input(
      z.object({
        days: z.number().default(30),
      })
    )
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // In production, fetch from database
      return {
        data: Array.from({ length: input.days }, (_, i) => ({
          date: new Date(Date.now() - (input.days - i) * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          score: 0.65 + Math.random() * 0.25,
        })),
      };
    }),

  /**
   * Get inclusivity trend data
   */
  getInclusivityTrend: protectedProcedure
    .input(
      z.object({
        days: z.number().default(30),
      })
    )
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("User not authenticated");
      }

      // In production, fetch from database
      return {
        data: Array.from({ length: input.days }, (_, i) => ({
          date: new Date(Date.now() - (input.days - i) * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          score: 0.8 + Math.random() * 0.15,
        })),
      };
    }),

  /**
   * Get top speakers
   */
  getTopSpeakers: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new Error("User not authenticated");
    }

    // In production, aggregate from database
    return {
      speakers: [
        { name: "Speaker A", speakingTime: 1200, sentiment: 0.85, engagement: 0.78 },
        { name: "Speaker B", speakingTime: 900, sentiment: 0.72, engagement: 0.65 },
        { name: "Speaker C", speakingTime: 750, sentiment: 0.68, engagement: 0.72 },
        { name: "Speaker D", speakingTime: 600, sentiment: 0.81, engagement: 0.88 },
        { name: "Speaker E", speakingTime: 450, sentiment: 0.76, engagement: 0.70 },
      ],
    };
  }),

  /**
   * Export analytics as PDF
   */
  exportPDF: protectedProcedure.mutation(async ({ ctx }) => {
    if (!ctx.user) {
      throw new Error("User not authenticated");
    }

    const mockRecordings = [
      {
        id: 1,
        name: "Q1 Planning Meeting",
        status: "completed",
        analysis: {
          sentimentScore: 0.85,
          engagementScore: 0.72,
          inclusivityScore: 0.91,
        },
      },
    ];

    const analytics = await generateAnalyticsReport(mockRecordings);
    const pdfHtml = await generatePDFReport(analytics, "ChorusCall.ai");

    return {
      success: true,
      html: pdfHtml,
      filename: `analytics-report-${new Date().toISOString().split("T")[0]}.pdf`,
    };
  }),

  /**
   * Export analytics as CSV
   */
  exportCSV: protectedProcedure.mutation(async ({ ctx }) => {
    if (!ctx.user) {
      throw new Error("User not authenticated");
    }

    const mockRecordings = [
      {
        id: 1,
        name: "Q1 Planning Meeting",
        status: "completed",
        analysis: {
          sentimentScore: 0.85,
          engagementScore: 0.72,
          inclusivityScore: 0.91,
        },
      },
    ];

    const analytics = await generateAnalyticsReport(mockRecordings);

    const csv = `Date,Total Recordings,Completed,Failed,Avg Sentiment,Avg Engagement,Avg Inclusivity
${new Date().toISOString().split("T")[0]},${analytics.totalRecordings},${analytics.completedRecordings},${analytics.failedRecordings},${analytics.averageSentiment},${analytics.averageEngagement},${analytics.averageInclusivity}`;

    return {
      success: true,
      csv,
      filename: `analytics-report-${new Date().toISOString().split("T")[0]}.csv`,
    };
  }),
});
