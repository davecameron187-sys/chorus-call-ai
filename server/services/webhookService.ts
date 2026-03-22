import axios from "axios";

export interface WebhookEvent {
  eventType: "recording.completed" | "recording.failed" | "batch.completed";
  recordingId?: number;
  batchId?: string;
  timestamp: Date;
  data: Record<string, unknown>;
}

export interface WebhookSubscription {
  id: string;
  userId: number;
  url: string;
  events: string[];
  active: boolean;
  createdAt: Date;
  lastTriggeredAt?: Date;
  failureCount: number;
}

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 5000;

export async function triggerWebhook(event: WebhookEvent, webhooks: WebhookSubscription[]): Promise<void> {
  for (const webhook of webhooks) {
    if (!webhook.active) continue;

    // Check if webhook is subscribed to this event type
    if (!webhook.events.includes(event.eventType)) continue;

    // Trigger webhook with retry logic
    await sendWebhookWithRetry(webhook, event);
  }
}

async function sendWebhookWithRetry(webhook: WebhookSubscription, event: WebhookEvent, attempt: number = 1): Promise<void> {
  try {
    const payload = {
      id: `${webhook.id}-${Date.now()}`,
      timestamp: event.timestamp.toISOString(),
      eventType: event.eventType,
      data: event.data,
    };

    const response = await axios.post(webhook.url, payload, {
      timeout: 10000,
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Signature": generateSignature(payload),
      },
    });

    if (response.status >= 200 && response.status < 300) {
      console.log(`[Webhook] Successfully delivered to ${webhook.url}`);
      // Update lastTriggeredAt and reset failureCount
      return;
    }

    throw new Error(`Webhook returned status ${response.status}`);
  } catch (error) {
    console.error(`[Webhook] Attempt ${attempt} failed for ${webhook.url}:`, error);

    if (attempt < MAX_RETRIES) {
      // Exponential backoff
      const delay = RETRY_DELAY_MS * Math.pow(2, attempt - 1);
      setTimeout(() => sendWebhookWithRetry(webhook, event, attempt + 1), delay);
    } else {
      console.error(`[Webhook] Max retries exceeded for ${webhook.url}`);
      // Update failureCount in database
    }
  }
}

function generateSignature(payload: Record<string, unknown>): string {
  // In production, use HMAC-SHA256 with webhook secret
  const crypto = require("crypto");
  const secret = process.env.WEBHOOK_SECRET || "demo-secret";
  return crypto.createHmac("sha256", secret).update(JSON.stringify(payload)).digest("hex");
}

export async function validateWebhookUrl(url: string): Promise<boolean> {
  try {
    // Send a test webhook
    const testPayload = {
      id: "test",
      timestamp: new Date().toISOString(),
      eventType: "test",
      data: { message: "This is a test webhook" },
    };

    const response = await axios.post(url, testPayload, {
      timeout: 5000,
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Test": "true",
      },
    });

    return response.status >= 200 && response.status < 300;
  } catch (error) {
    console.error(`[Webhook] Validation failed for ${url}:`, error);
    return false;
  }
}


// Slack/Teams Notification Functions

export interface NotificationPayload {
  title: string;
  message: string;
  severity?: "low" | "medium" | "high";
  operatorName?: string;
  details?: Record<string, any>;
  actionUrl?: string;
}

/**
 * Send notification to Slack webhook
 */
export async function sendSlackNotification(
  webhookUrl: string,
  payload: NotificationPayload
): Promise<boolean> {
  try {
    const color = getSeverityColor(payload.severity);
    const slackMessage = {
      attachments: [
        {
          color,
          title: payload.title,
          text: payload.message,
          fields: [
            {
              title: "Operator",
              value: payload.operatorName || "Unknown",
              short: true,
            },
            {
              title: "Severity",
              value: payload.severity?.toUpperCase() || "INFO",
              short: true,
            },
            ...(payload.details
              ? Object.entries(payload.details).map(([key, value]) => ({
                  title: key,
                  value: String(value),
                  short: true,
                }))
              : []),
          ],
          footer: "ChorusCall.ai",
          ts: Math.floor(Date.now() / 1000),
        },
      ],
    };

    const response = await axios.post(webhookUrl, slackMessage, {
      timeout: 10000,
      headers: { "Content-Type": "application/json" },
    });

    return response.status >= 200 && response.status < 300;
  } catch (error) {
    console.error("[Slack Webhook] Error:", error);
    return false;
  }
}

/**
 * Send notification to Teams webhook
 */
export async function sendTeamsNotification(
  webhookUrl: string,
  payload: NotificationPayload
): Promise<boolean> {
  try {
    const themeColor = getSeverityHexColor(payload.severity);
    const teamsMessage = {
      "@type": "MessageCard",
      "@context": "https://schema.org/extensions",
      summary: payload.title,
      themeColor,
      sections: [
        {
          activityTitle: payload.title,
          activitySubtitle: payload.operatorName ? `Operator: ${payload.operatorName}` : "",
          text: payload.message,
          facts: [
            {
              name: "Severity",
              value: payload.severity?.toUpperCase() || "INFO",
            },
            {
              name: "Time",
              value: new Date().toLocaleString(),
            },
            ...(payload.details
              ? Object.entries(payload.details).map(([key, value]) => ({
                  name: key,
                  value: String(value),
                }))
              : []),
          ],
        },
      ],
    };

    const response = await axios.post(webhookUrl, teamsMessage, {
      timeout: 10000,
      headers: { "Content-Type": "application/json" },
    });

    return response.status >= 200 && response.status < 300;
  } catch (error) {
    console.error("[Teams Webhook] Error:", error);
    return false;
  }
}

/**
 * Get color code for severity level
 */
function getSeverityColor(severity?: string): string {
  switch (severity) {
    case "high":
      return "#dc2626"; // red
    case "medium":
      return "#f59e0b"; // amber
    case "low":
      return "#10b981"; // green
    default:
      return "#3b82f6"; // blue
  }
}

/**
 * Get hex color for severity level
 */
function getSeverityHexColor(severity?: string): string {
  return getSeverityColor(severity);
}
