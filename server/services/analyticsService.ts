export interface AnalyticsData {
  totalRecordings: number;
  completedRecordings: number;
  failedRecordings: number;
  averageSentiment: number;
  averageEngagement: number;
  averageInclusivity: number;
  sentimentTrend: Array<{ date: string; score: number }>;
  engagementTrend: Array<{ date: string; score: number }>;
  inclusivityTrend: Array<{ date: string; score: number }>;
  topSpeakers: Array<{ name: string; speakingTime: number; sentiment: number }>;
  engagementPatterns: {
    highEngagement: number;
    mediumEngagement: number;
    lowEngagement: number;
  };
  inclusivityMetrics: {
    voiceEquity: number;
    interruptionRate: number;
    speakerDiversity: number;
  };
}

export async function generateAnalyticsReport(recordings: any[]): Promise<AnalyticsData> {
  const totalRecordings = recordings.length;
  const completedRecordings = recordings.filter((r) => r.status === "completed").length;
  const failedRecordings = recordings.filter((r) => r.status === "failed").length;

  // Calculate averages
  const completedAnalysis = recordings.filter((r) => r.status === "completed" && r.analysis);
  const averageSentiment = completedAnalysis.length > 0 ? completedAnalysis.reduce((sum, r) => sum + (r.analysis.sentimentScore || 0), 0) / completedAnalysis.length : 0;
  const averageEngagement = completedAnalysis.length > 0 ? completedAnalysis.reduce((sum, r) => sum + (r.analysis.engagementScore || 0), 0) / completedAnalysis.length : 0;
  const averageInclusivity = completedAnalysis.length > 0 ? completedAnalysis.reduce((sum, r) => sum + (r.analysis.inclusivityScore || 0), 0) / completedAnalysis.length : 0;

  // Generate trends (mock data - in production, fetch from database)
  const sentimentTrend = generateTrend(7, averageSentiment);
  const engagementTrend = generateTrend(7, averageEngagement);
  const inclusivityTrend = generateTrend(7, averageInclusivity);

  // Top speakers (mock data)
  const topSpeakers = [
    { name: "Speaker A", speakingTime: 1200, sentiment: 0.85 },
    { name: "Speaker B", speakingTime: 900, sentiment: 0.72 },
    { name: "Speaker C", speakingTime: 750, sentiment: 0.68 },
  ];

  // Engagement patterns
  const engagementPatterns = {
    highEngagement: Math.round(completedAnalysis.filter((r) => r.analysis?.engagementScore > 0.7).length / completedAnalysis.length * 100),
    mediumEngagement: Math.round(completedAnalysis.filter((r) => r.analysis?.engagementScore > 0.4 && r.analysis?.engagementScore <= 0.7).length / completedAnalysis.length * 100),
    lowEngagement: Math.round(completedAnalysis.filter((r) => r.analysis?.engagementScore <= 0.4).length / completedAnalysis.length * 100),
  };

  // Inclusivity metrics
  const inclusivityMetrics = {
    voiceEquity: averageInclusivity * 100,
    interruptionRate: Math.max(0, 100 - averageInclusivity * 100),
    speakerDiversity: Math.min(100, (completedAnalysis.length / 10) * 100),
  };

  return {
    totalRecordings,
    completedRecordings,
    failedRecordings,
    averageSentiment,
    averageEngagement,
    averageInclusivity,
    sentimentTrend,
    engagementTrend,
    inclusivityTrend,
    topSpeakers,
    engagementPatterns,
    inclusivityMetrics,
  };
}

function generateTrend(days: number, baseScore: number): Array<{ date: string; score: number }> {
  const trend = [];
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);

    // Add some variance to the base score
    const variance = (Math.random() - 0.5) * 0.1;
    const score = Math.max(0, Math.min(1, baseScore + variance));

    trend.push({
      date: date.toISOString().split("T")[0],
      score: parseFloat(score.toFixed(2)),
    });
  }

  return trend;
}

export async function generatePDFReport(analytics: AnalyticsData, companyName: string): Promise<string> {
  // In production, use a PDF library like jsPDF or ReportLab
  const reportHTML = `
    <html>
      <head>
        <title>ChorusCall.ai Analytics Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; }
          h1 { color: #667eea; }
          .metric { margin: 20px 0; padding: 15px; background: #f5f5f5; border-radius: 5px; }
          .metric-value { font-size: 24px; font-weight: bold; color: #667eea; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
          th { background-color: #667eea; color: white; }
        </style>
      </head>
      <body>
        <h1>${companyName} - ChorusCall.ai Analytics Report</h1>
        <p>Generated: ${new Date().toLocaleDateString()}</p>
        
        <div class="metric">
          <h3>Total Recordings</h3>
          <div class="metric-value">${analytics.totalRecordings}</div>
          <p>Completed: ${analytics.completedRecordings} | Failed: ${analytics.failedRecordings}</p>
        </div>
        
        <div class="metric">
          <h3>Average Sentiment Score</h3>
          <div class="metric-value">${(analytics.averageSentiment * 100).toFixed(1)}%</div>
        </div>
        
        <div class="metric">
          <h3>Average Engagement Score</h3>
          <div class="metric-value">${(analytics.averageEngagement * 100).toFixed(1)}%</div>
        </div>
        
        <div class="metric">
          <h3>Average Inclusivity Score</h3>
          <div class="metric-value">${(analytics.averageInclusivity * 100).toFixed(1)}%</div>
        </div>
        
        <h2>Engagement Patterns</h2>
        <table>
          <tr>
            <th>Pattern</th>
            <th>Percentage</th>
          </tr>
          <tr>
            <td>High Engagement</td>
            <td>${analytics.engagementPatterns.highEngagement}%</td>
          </tr>
          <tr>
            <td>Medium Engagement</td>
            <td>${analytics.engagementPatterns.mediumEngagement}%</td>
          </tr>
          <tr>
            <td>Low Engagement</td>
            <td>${analytics.engagementPatterns.lowEngagement}%</td>
          </tr>
        </table>
        
        <h2>Inclusivity Metrics</h2>
        <table>
          <tr>
            <th>Metric</th>
            <th>Score</th>
          </tr>
          <tr>
            <td>Voice Equity</td>
            <td>${analytics.inclusivityMetrics.voiceEquity.toFixed(1)}%</td>
          </tr>
          <tr>
            <td>Interruption Rate</td>
            <td>${analytics.inclusivityMetrics.interruptionRate.toFixed(1)}%</td>
          </tr>
          <tr>
            <td>Speaker Diversity</td>
            <td>${analytics.inclusivityMetrics.speakerDiversity.toFixed(1)}%</td>
          </tr>
        </table>
      </body>
    </html>
  `;

  return reportHTML;
}
