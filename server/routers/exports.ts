import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { generateReportPDF, generateTranscriptPDF } from "../services/pdfExportService";

export const exportsRouter = router({
  /**
   * Generate and download full analysis report as PDF
   */
  generateReport: protectedProcedure
    .input(
      z.object({
        recordingId: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      // In a real implementation, fetch recording and analysis data from DB
      // For now, return a placeholder
      const mockData = {
        recordingName: "Meeting Recording",
        uploadedAt: new Date(),
        transcription: {
          text: "This is a sample transcription of the meeting...",
          language: "en",
        },
        sentiment: {
          overallScore: 0.75,
          positivePercentage: 75,
          negativePercentage: 10,
          neutralPercentage: 15,
        },
        engagement: {
          engagementScore: 0.82,
          averageSpeakingTime: 45,
          silencePercentage: 15,
          interruptionCount: 3,
        },
        inclusivity: {
          voiceEquityScore: 0.78,
          speakerCount: 4,
          recommendations: [
            "Encourage quieter participants to speak more",
            "Reduce interruptions to improve flow",
            "Ensure all voices are heard equally",
          ],
        },
      };

      const pdfBuffer = await generateReportPDF(mockData);
      return {
        success: true,
        fileName: `ChorusCall_Report_${input.recordingId}.pdf`,
        fileSize: pdfBuffer.length,
      };
    }),

  /**
   * Generate and download transcript as PDF
   */
  generateTranscript: protectedProcedure
    .input(
      z.object({
        recordingId: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      // In a real implementation, fetch transcription from DB
      const mockTranscript = "This is a sample meeting transcript...";

      const pdfBuffer = await generateTranscriptPDF(`Recording_${input.recordingId}`, mockTranscript);
      return {
        success: true,
        fileName: `Transcript_${input.recordingId}.pdf`,
        fileSize: pdfBuffer.length,
      };
    }),
});
