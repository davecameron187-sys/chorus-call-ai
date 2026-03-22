import { emailService } from "./emailService";

export interface ReportMetrics {
  period: string;
  recordingCount: number;
  averageSentiment: number;
  sentimentBreakdown: {
    positive: number;
    neutral: number;
    negative: number;
  };
  averageEngagement: number;
  engagementTrend: "improving" | "stable" | "declining";
  averageInclusivity: number;
  inclusivityTrend: "improving" | "stable" | "declining";
  topSpeakers: Array<{
    name: string;
    speakingTime: number;
    sentiment: number;
  }>;
  recommendations: string[];
}

export class ReportGenerationService {
  /**
   * Generate sentiment and engagement report
   */
  public static async generateReport(
    userId: number,
    period: string,
    filters?: any
  ): Promise<ReportMetrics> {
    // In production, fetch from database with aggregation
    const mockMetrics: ReportMetrics = {
      period,
      recordingCount: 12,
      averageSentiment: 0.82,
      sentimentBreakdown: {
        positive: 0.65,
        neutral: 0.25,
        negative: 0.1,
      },
      averageEngagement: 0.76,
      engagementTrend: "improving",
      averageInclusivity: 0.88,
      inclusivityTrend: "improving",
      topSpeakers: [
        {
          name: "Speaker A",
          speakingTime: 2400,
          sentiment: 0.85,
        },
        {
          name: "Speaker B",
          speakingTime: 1800,
          sentiment: 0.78,
        },
        {
          name: "Speaker C",
          speakingTime: 1200,
          sentiment: 0.92,
        },
      ],
      recommendations: [
        "Sentiment has improved 8% this week - maintain current discussion style",
        "Engagement is trending upward - consider increasing meeting frequency",
        "Inclusivity score is strong at 88% - ensure all voices continue to be heard",
        "Speaker A dominates 40% of speaking time - encourage more balanced participation",
      ],
    };

    return mockMetrics;
  }

  /**
   * Generate HTML report
   */
  public static async generateHTMLReport(metrics: ReportMetrics, template?: any): Promise<string> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1f2937; }
            .header { background: linear-gradient(135deg, #0891b2 0%, #0e7490 100%); color: white; padding: 30px; text-align: center; }
            .header h1 { margin: 0; font-size: 28px; }
            .header p { margin: 10px 0 0 0; opacity: 0.9; }
            .section { margin: 30px 0; padding: 20px; border-left: 4px solid #0891b2; background: #f0f9fa; }
            .section h2 { margin: 0 0 15px 0; color: #0e7490; font-size: 18px; }
            .metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
            .metric { background: white; padding: 15px; border-radius: 8px; text-align: center; }
            .metric-value { font-size: 32px; font-weight: bold; color: #0891b2; }
            .metric-label { font-size: 12px; color: #6b7280; text-transform: uppercase; margin-top: 5px; }
            .trend { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
            .trend.improving { background: #dcfce7; color: #166534; }
            .trend.stable { background: #fef3c7; color: #92400e; }
            .trend.declining { background: #fee2e2; color: #991b1b; }
            .speakers { list-style: none; padding: 0; margin: 0; }
            .speaker { background: white; padding: 12px; margin: 10px 0; border-radius: 6px; display: flex; justify-content: space-between; }
            .recommendations { list-style: none; padding: 0; margin: 0; }
            .recommendation { background: white; padding: 12px; margin: 10px 0; border-radius: 6px; border-left: 3px solid #10b981; }
            .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>📊 Meeting Analytics Report</h1>
            <p>Period: ${metrics.period}</p>
          </div>

          <div style="max-width: 800px; margin: 0 auto; padding: 20px;">
            <!-- Overview -->
            <div class="section">
              <h2>📈 Overview</h2>
              <div class="metrics">
                <div class="metric">
                  <div class="metric-value">${metrics.recordingCount}</div>
                  <div class="metric-label">Recordings Analyzed</div>
                </div>
                <div class="metric">
                  <div class="metric-value">${(metrics.averageSentiment * 100).toFixed(0)}%</div>
                  <div class="metric-label">Avg Sentiment</div>
                </div>
                <div class="metric">
                  <div class="metric-value">${(metrics.averageEngagement * 100).toFixed(0)}%</div>
                  <div class="metric-label">Avg Engagement</div>
                </div>
                <div class="metric">
                  <div class="metric-value">${(metrics.averageInclusivity * 100).toFixed(0)}%</div>
                  <div class="metric-label">Avg Inclusivity</div>
                </div>
              </div>
            </div>

            <!-- Sentiment Analysis -->
            <div class="section">
              <h2>😊 Sentiment Analysis</h2>
              <p>Average sentiment score: <strong>${(metrics.averageSentiment * 100).toFixed(1)}%</strong></p>
              <p>Trend: <span class="trend ${metrics.sentimentTrend}">${metrics.sentimentTrend.toUpperCase()}</span></p>
              <div class="metrics">
                <div class="metric">
                  <div class="metric-value" style="color: #10b981;">${(metrics.sentimentBreakdown.positive * 100).toFixed(0)}%</div>
                  <div class="metric-label">Positive</div>
                </div>
                <div class="metric">
                  <div class="metric-value" style="color: #f59e0b;">${(metrics.sentimentBreakdown.neutral * 100).toFixed(0)}%</div>
                  <div class="metric-label">Neutral</div>
                </div>
                <div class="metric">
                  <div class="metric-value" style="color: #ef4444;">${(metrics.sentimentBreakdown.negative * 100).toFixed(0)}%</div>
                  <div class="metric-label">Negative</div>
                </div>
              </div>
            </div>

            <!-- Engagement Analysis -->
            <div class="section">
              <h2>🎯 Engagement Analysis</h2>
              <p>Average engagement score: <strong>${(metrics.averageEngagement * 100).toFixed(1)}%</strong></p>
              <p>Trend: <span class="trend ${metrics.engagementTrend}">${metrics.engagementTrend.toUpperCase()}</span></p>
            </div>

            <!-- Inclusivity Analysis -->
            <div class="section">
              <h2>🤝 Inclusivity Analysis</h2>
              <p>Average inclusivity score: <strong>${(metrics.averageInclusivity * 100).toFixed(1)}%</strong></p>
              <p>Trend: <span class="trend ${metrics.inclusivityTrend}">${metrics.inclusivityTrend.toUpperCase()}</span></p>
            </div>

            <!-- Top Speakers -->
            <div class="section">
              <h2>🎤 Top Speakers</h2>
              <ul class="speakers">
                ${metrics.topSpeakers
                  .map(
                    (speaker) => `
                  <li class="speaker">
                    <span>${speaker.name}</span>
                    <span>${(speaker.speakingTime / 60).toFixed(0)}m | Sentiment: ${(speaker.sentiment * 100).toFixed(0)}%</span>
                  </li>
                `
                  )
                  .join("")}
              </ul>
            </div>

            <!-- Recommendations -->
            <div class="section">
              <h2>💡 Recommendations</h2>
              <ul class="recommendations">
                ${metrics.recommendations.map((rec) => `<li class="recommendation">${rec}</li>`).join("")}
              </ul>
            </div>

            <div class="footer">
              <p>This report was automatically generated by ChorusCall.ai</p>
              <p>© 2026 ChorusCall. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return html;
  }

  /**
   * Generate CSV report
   */
  public static async generateCSVReport(metrics: ReportMetrics): Promise<string> {
    const csv = [
      ["Meeting Analytics Report"],
      ["Period", metrics.period],
      [""],
      ["Overview"],
      ["Metric", "Value"],
      ["Recordings Analyzed", metrics.recordingCount],
      ["Average Sentiment", `${(metrics.averageSentiment * 100).toFixed(1)}%`],
      ["Average Engagement", `${(metrics.averageEngagement * 100).toFixed(1)}%`],
      ["Average Inclusivity", `${(metrics.averageInclusivity * 100).toFixed(1)}%`],
      [""],
      ["Sentiment Breakdown"],
      ["Positive", `${(metrics.sentimentBreakdown.positive * 100).toFixed(1)}%`],
      ["Neutral", `${(metrics.sentimentBreakdown.neutral * 100).toFixed(1)}%`],
      ["Negative", `${(metrics.sentimentBreakdown.negative * 100).toFixed(1)}%`],
      [""],
      ["Top Speakers"],
      ["Name", "Speaking Time (min)", "Sentiment"],
      ...metrics.topSpeakers.map((s) => [s.name, (s.speakingTime / 60).toFixed(0), `${(s.sentiment * 100).toFixed(0)}%`]),
      [""],
      ["Recommendations"],
      ...metrics.recommendations.map((r) => [r]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    return csv;
  }

  /**
   * Send report via email
   */
  public static async sendReportEmail(
    recipients: string[],
    metrics: ReportMetrics,
    htmlContent: string,
    csvContent: string
  ): Promise<boolean> {
    try {
      // In production, use emailService.sendEmail with attachments
      console.log(`[ReportGeneration] Sending report to ${recipients.join(", ")}`);
      console.log(`[ReportGeneration] Report period: ${metrics.period}`);
      console.log(`[ReportGeneration] Recipients: ${recipients.length}`);

      return true;
    } catch (error) {
      console.error("[ReportGeneration] Failed to send report:", error);
      return false;
    }
  }
}
