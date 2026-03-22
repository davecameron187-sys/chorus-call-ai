import { notifyOwner } from "../_core/notification";

export interface EmailNotificationPayload {
  recipientEmail: string;
  subject: string;
  title: string;
  message: string;
  actionType: "upload" | "processing_failed" | "quota_warning" | "compliance_report";
  operatorName?: string;
  details?: Record<string, any>;
}

/**
 * Send email notification to admin
 */
export async function sendEmailNotification(payload: EmailNotificationPayload): Promise<boolean> {
  try {
    const formattedMessage = formatEmailMessage(payload);

    // Use Manus notification API to send email
    const result = await notifyOwner({
      title: payload.subject,
      content: formattedMessage,
    });

    console.log(`[EmailNotification] Sent to ${payload.recipientEmail}:`, payload.subject);
    return result;
  } catch (error) {
    console.error("[EmailNotification] Failed to send:", error);
    return false;
  }
}

/**
 * Format email message based on action type
 */
function formatEmailMessage(payload: EmailNotificationPayload): string {
  const baseMessage = `
Operator: ${payload.operatorName || "Unknown"}
Action: ${payload.actionType}
Time: ${new Date().toLocaleString()}

${payload.message}
  `;

  switch (payload.actionType) {
    case "upload":
      return `
${baseMessage}

File Details:
- Size: ${payload.details?.fileSize ? formatBytes(payload.details.fileSize) : "N/A"}
- Duration: ${payload.details?.duration || "N/A"}
- Format: ${payload.details?.format || "N/A"}
      `;

    case "processing_failed":
      return `
${baseMessage}

Error Details:
- Recording ID: ${payload.details?.recordingId || "N/A"}
- Error: ${payload.details?.error || "Unknown error"}
- Retry: ${payload.details?.canRetry ? "Yes" : "No"}
      `;

    case "quota_warning":
      return `
${baseMessage}

Quota Status:
- Used: ${payload.details?.used || "N/A"}
- Limit: ${payload.details?.limit || "N/A"}
- Remaining: ${payload.details?.remaining || "N/A"}
      `;

    case "compliance_report":
      return `
${baseMessage}

Report Summary:
- Period: ${payload.details?.period || "N/A"}
- Total Actions: ${payload.details?.totalActions || 0}
- Success Rate: ${payload.details?.successRate || "N/A"}%
      `;

    default:
      return baseMessage;
  }
}

/**
 * Format bytes to human-readable format
 */
function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}

/**
 * Send critical action alert
 */
export async function sendCriticalActionAlert(
  operatorName: string,
  actionType: string,
  details: Record<string, any>
): Promise<boolean> {
  const criticalActions = ["large_upload", "processing_failure", "quota_exceeded"];

  if (!criticalActions.includes(actionType)) {
    return false;
  }

  const payload: EmailNotificationPayload = {
    recipientEmail: "admin@chorusai.demo",
    subject: `ALERT: ${actionType.toUpperCase()} - ${operatorName}`,
    title: `Critical Action Alert`,
    message: `${operatorName} performed a critical action: ${actionType}`,
    actionType: "upload",
    operatorName,
    details,
  };

  return await sendEmailNotification(payload);
}

/**
 * Send compliance report via email
 */
export async function sendComplianceReportEmail(
  recipientEmail: string,
  reportData: Record<string, any>
): Promise<boolean> {
  const payload: EmailNotificationPayload = {
    recipientEmail,
    subject: `Compliance Report - ${new Date().toLocaleDateString()}`,
    title: "Compliance Report",
    message: "Your scheduled compliance report is ready",
    actionType: "compliance_report",
    details: reportData,
  };

  return await sendEmailNotification(payload);
}
