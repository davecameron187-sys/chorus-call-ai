import axios from "axios";

/**
 * Zapier Service
 * Handles OAuth integration, webhook management, and event triggering
 */

const ZAPIER_API_BASE = "https://zapier.com/api/v1";
const ZAPIER_OAUTH_BASE = "https://zapier.com/oauth/authorize";

export interface ZapierOAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export interface ZapierWebhookPayload {
  eventType: string;
  recordingId?: number;
  reportId?: number;
  scheduleId?: number;
  data: Record<string, any>;
  timestamp: string;
}

export class ZapierService {
  private clientId: string;
  private clientSecret: string;
  private redirectUri: string;

  constructor(config: ZapierOAuthConfig) {
    this.clientId = config.clientId;
    this.clientSecret = config.clientSecret;
    this.redirectUri = config.redirectUri;
  }

  /**
   * Generate OAuth authorization URL
   */
  getAuthorizationUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      response_type: "code",
      state,
      scope: "webhook.write webhook.read",
    });

    return `${ZAPIER_OAUTH_BASE}?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCodeForToken(code: string): Promise<{
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  }> {
    try {
      const response = await axios.post(`${ZAPIER_API_BASE}/oauth/token`, {
        grant_type: "authorization_code",
        code,
        client_id: this.clientId,
        client_secret: this.clientSecret,
        redirect_uri: this.redirectUri,
      });

      return {
        accessToken: response.data.access_token,
        refreshToken: response.data.refresh_token,
        expiresIn: response.data.expires_in,
      };
    } catch (error) {
      throw new Error(`Failed to exchange code for token: ${error}`);
    }
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshAccessToken(refreshToken: string): Promise<{
    accessToken: string;
    expiresIn: number;
  }> {
    try {
      const response = await axios.post(`${ZAPIER_API_BASE}/oauth/token`, {
        grant_type: "refresh_token",
        refresh_token: refreshToken,
        client_id: this.clientId,
        client_secret: this.clientSecret,
      });

      return {
        accessToken: response.data.access_token,
        expiresIn: response.data.expires_in,
      };
    } catch (error) {
      throw new Error(`Failed to refresh access token: ${error}`);
    }
  }

  /**
   * Create a webhook subscription
   */
  async createWebhook(
    accessToken: string,
    webhookUrl: string,
    eventType: string
  ): Promise<{
    webhookId: string;
    url: string;
    event: string;
  }> {
    try {
      const response = await axios.post(
        `${ZAPIER_API_BASE}/webhooks`,
        {
          url: webhookUrl,
          event: eventType,
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      return {
        webhookId: response.data.id,
        url: response.data.url,
        event: response.data.event,
      };
    } catch (error) {
      throw new Error(`Failed to create webhook: ${error}`);
    }
  }

  /**
   * Delete a webhook subscription
   */
  async deleteWebhook(accessToken: string, webhookId: string): Promise<void> {
    try {
      await axios.delete(`${ZAPIER_API_BASE}/webhooks/${webhookId}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
    } catch (error) {
      throw new Error(`Failed to delete webhook: ${error}`);
    }
  }

  /**
   * List all webhooks for a user
   */
  async listWebhooks(accessToken: string): Promise<
    Array<{
      id: string;
      url: string;
      event: string;
      createdAt: string;
    }>
  > {
    try {
      const response = await axios.get(`${ZAPIER_API_BASE}/webhooks`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      return response.data.results || [];
    } catch (error) {
      throw new Error(`Failed to list webhooks: ${error}`);
    }
  }

  /**
   * Trigger a webhook event
   */
  async triggerWebhook(webhookUrl: string, payload: ZapierWebhookPayload): Promise<void> {
    try {
      await axios.post(webhookUrl, payload, {
        headers: {
          "Content-Type": "application/json",
        },
        timeout: 10000,
      });
    } catch (error) {
      throw new Error(`Failed to trigger webhook: ${error}`);
    }
  }

  /**
   * Get pre-built Zap templates
   */
  static getZapTemplates() {
    return [
      {
        id: "slack-notification",
        name: "Send Report to Slack",
        description: "Post report summary to a Slack channel",
        integrationType: "slack",
        category: "messaging",
        config: {
          webhookEventType: "report_generated",
          messageTemplate: "📊 New Report Generated\nName: {{reportName}}\nSentiment: {{sentiment}}\nEngagement: {{engagement}}",
          fieldMappings: {
            channel: "slack_channel",
            message: "message_template",
          },
        },
      },
      {
        id: "google-drive-save",
        name: "Save Report to Google Drive",
        description: "Automatically save reports as PDFs to Google Drive",
        integrationType: "google_drive",
        category: "storage",
        config: {
          webhookEventType: "report_generated",
          fieldMappings: {
            folderId: "google_drive_folder",
            fileName: "report_name",
          },
        },
      },
      {
        id: "jira-ticket",
        name: "Create Jira Ticket from Report",
        description: "Create a Jira ticket when report sentiment is low",
        integrationType: "jira",
        category: "ticketing",
        config: {
          webhookEventType: "report_generated",
          fieldMappings: {
            projectKey: "jira_project",
            issueType: "Task",
            summary: "Report: {{reportName}}",
            description: "Sentiment: {{sentiment}}, Engagement: {{engagement}}",
          },
        },
      },
      {
        id: "email-digest",
        name: "Email Report Digest",
        description: "Send report summary via email",
        integrationType: "email",
        category: "email",
        config: {
          webhookEventType: "report_generated",
          messageTemplate: "Report: {{reportName}}\nSentiment: {{sentiment}}\nEngagement: {{engagement}}\nInclusivity: {{inclusivity}}",
          fieldMappings: {
            to: "recipient_email",
            subject: "New ChorusCall.ai Report",
          },
        },
      },
      {
        id: "teams-notification",
        name: "Send Report to Microsoft Teams",
        description: "Post report summary to a Teams channel",
        integrationType: "teams",
        category: "messaging",
        config: {
          webhookEventType: "report_generated",
          messageTemplate: "📊 New Report: {{reportName}}\nSentiment: {{sentiment}}\nEngagement: {{engagement}}",
          fieldMappings: {
            channel: "teams_channel",
            message: "message_template",
          },
        },
      },
      {
        id: "airtable-record",
        name: "Add Report to Airtable",
        description: "Create a new record in Airtable with report data",
        integrationType: "airtable",
        category: "storage",
        config: {
          webhookEventType: "report_generated",
          fieldMappings: {
            baseId: "airtable_base",
            tableId: "airtable_table",
            fields: {
              name: "reportName",
              sentiment: "sentiment",
              engagement: "engagement",
              inclusivity: "inclusivity",
            },
          },
        },
      },
    ];
  }

  /**
   * Build webhook payload for report event
   */
  static buildReportPayload(reportData: any): ZapierWebhookPayload {
    return {
      eventType: "report_generated",
      reportId: reportData.id,
      recordingId: reportData.recordingId,
      scheduleId: reportData.scheduleId,
      data: {
        reportName: reportData.name,
        sentiment: reportData.sentiment,
        engagement: reportData.engagement,
        inclusivity: reportData.inclusivity,
        speakers: reportData.speakers,
        generatedAt: reportData.generatedAt,
        recipients: reportData.recipients,
      },
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Validate webhook URL
   */
  static isValidWebhookUrl(url: string): boolean {
    try {
      const urlObj = new URL(url);
      return urlObj.protocol === "https:" || urlObj.protocol === "http:";
    } catch {
      return false;
    }
  }
}
