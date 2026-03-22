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
