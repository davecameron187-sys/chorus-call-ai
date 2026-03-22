import axios from "axios";

export interface SlackMessage {
  channel: string;
  text: string;
  blocks?: any[];
  attachments?: any[];
}

export interface TeamsMessage {
  webhook_url: string;
  title: string;
  text: string;
  sections?: any[];
  actions?: any[];
}

export async function sendSlackNotification(webhookUrl: string, recordingName: string, analysis: any): Promise<boolean> {
  try {
    const message: SlackMessage = {
      channel: "#choruscall-notifications",
      text: `🎉 Recording analysis complete: ${recordingName}`,
      blocks: [
        {
          type: "header",
          text: {
            type: "plain_text",
            text: "✅ Recording Analysis Complete",
          },
        },
        {
          type: "section",
          fields: [
            {
              type: "mrkdwn",
              text: `*Recording:*\n${recordingName}`,
            },
            {
              type: "mrkdwn",
              text: `*Status:*\nCompleted`,
            },
          ],
        },
        {
          type: "section",
          fields: [
            {
              type: "mrkdwn",
              text: `*Sentiment Score:*\n${(analysis.sentimentScore * 100).toFixed(1)}%`,
            },
            {
              type: "mrkdwn",
              text: `*Engagement Score:*\n${(analysis.engagementScore * 100).toFixed(1)}%`,
            },
            {
              type: "mrkdwn",
              text: `*Inclusivity Score:*\n${(analysis.inclusivityScore * 100).toFixed(1)}%`,
            },
          ],
        },
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: `📊 *Key Insights:*\n• Sentiment: ${analysis.sentimentScore > 0.7 ? "Positive" : analysis.sentimentScore > 0.4 ? "Neutral" : "Negative"}\n• Engagement: ${analysis.engagementScore > 0.7 ? "High" : "Moderate"}\n• Inclusivity: ${analysis.inclusivityScore > 0.8 ? "Excellent" : "Good"}`,
          },
        },
        {
          type: "actions",
          elements: [
            {
              type: "button",
              text: {
                type: "plain_text",
                text: "View Results",
              },
              url: `${process.env.APP_URL}/dashboard`,
              action_id: "view_results",
            },
          ],
        },
      ],
    };

    const response = await axios.post(webhookUrl, message, {
      timeout: 10000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log(`[Slack] Notification sent successfully`);
    return response.status === 200;
  } catch (error) {
    console.error(`[Slack] Failed to send notification:`, error);
    return false;
  }
}

export async function sendTeamsNotification(webhookUrl: string, recordingName: string, analysis: any): Promise<boolean> {
  try {
    const message = {
      "@type": "MessageCard",
      "@context": "https://schema.org/extensions",
      summary: `Recording analysis complete: ${recordingName}`,
      themeColor: "667eea",
      title: "✅ Recording Analysis Complete",
      sections: [
        {
          activityTitle: recordingName,
          activitySubtitle: "Analysis Results",
          facts: [
            {
              name: "Sentiment Score",
              value: `${(analysis.sentimentScore * 100).toFixed(1)}%`,
            },
            {
              name: "Engagement Score",
              value: `${(analysis.engagementScore * 100).toFixed(1)}%`,
            },
            {
              name: "Inclusivity Score",
              value: `${(analysis.inclusivityScore * 100).toFixed(1)}%`,
            },
            {
              name: "Status",
              value: "Completed",
            },
          ],
          markdown: true,
        },
        {
          activityTitle: "Key Insights",
          text: `• Sentiment: ${analysis.sentimentScore > 0.7 ? "Positive" : analysis.sentimentScore > 0.4 ? "Neutral" : "Negative"}\n• Engagement: ${analysis.engagementScore > 0.7 ? "High" : "Moderate"}\n• Inclusivity: ${analysis.inclusivityScore > 0.8 ? "Excellent" : "Good"}`,
        },
      ],
      potentialAction: [
        {
          "@type": "OpenUri",
          name: "View Results",
          targets: [
            {
              os: "default",
              uri: `${process.env.APP_URL}/dashboard`,
            },
          ],
        },
      ],
    };

    const response = await axios.post(webhookUrl, message, {
      timeout: 10000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log(`[Teams] Notification sent successfully`);
    return response.status === 200;
  } catch (error) {
    console.error(`[Teams] Failed to send notification:`, error);
    return false;
  }
}

export async function validateSlackWebhook(webhookUrl: string): Promise<boolean> {
  try {
    const testMessage = {
      text: "ChorusCall.ai Slack integration test",
    };

    const response = await axios.post(webhookUrl, testMessage, {
      timeout: 5000,
    });

    return response.status === 200;
  } catch (error) {
    console.error(`[Slack] Webhook validation failed:`, error);
    return false;
  }
}

export async function validateTeamsWebhook(webhookUrl: string): Promise<boolean> {
  try {
    const testMessage = {
      "@type": "MessageCard",
      "@context": "https://schema.org/extensions",
      summary: "ChorusCall.ai Teams integration test",
      title: "Integration Test",
      text: "If you see this message, the Teams integration is working correctly.",
    };

    const response = await axios.post(webhookUrl, testMessage, {
      timeout: 5000,
    });

    return response.status === 200;
  } catch (error) {
    console.error(`[Teams] Webhook validation failed:`, error);
    return false;
  }
}
