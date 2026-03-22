import nodemailer from "nodemailer";
import { Buffer } from "buffer";

// Configure email service (using test credentials for demo)
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.ethereal.email",
  port: parseInt(process.env.EMAIL_PORT || "587"),
  secure: process.env.EMAIL_SECURE === "true",
  auth: {
    user: process.env.EMAIL_USER || "demo@ethereal.email",
    pass: process.env.EMAIL_PASSWORD || "demo_password",
  },
});

export interface NotificationData {
  recordingName: string;
  userEmail: string;
  processingTime: number;
  transcriptionLength: number;
  sentimentScore: number;
  engagementScore: number;
  inclusivityScore: number;
  pdfBuffer?: Buffer;
}

export async function sendCompletionNotification(data: NotificationData): Promise<boolean> {
  try {
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 28px;">✅ Recording Analysis Complete</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Your recording has been processed successfully</p>
        </div>
        
        <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e0e0e0;">
          <h2 style="color: #333; margin-top: 0;">Recording: ${data.recordingName}</h2>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #667eea; margin-top: 0;">Analysis Results</h3>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
              <div>
                <p style="margin: 0; color: #666; font-size: 12px; text-transform: uppercase; font-weight: bold;">Processing Time</p>
                <p style="margin: 5px 0 0 0; font-size: 18px; color: #333; font-weight: bold;">${data.processingTime}s</p>
              </div>
              
              <div>
                <p style="margin: 0; color: #666; font-size: 12px; text-transform: uppercase; font-weight: bold;">Transcription Length</p>
                <p style="margin: 5px 0 0 0; font-size: 18px; color: #333; font-weight: bold;">${data.transcriptionLength} words</p>
              </div>
              
              <div>
                <p style="margin: 0; color: #666; font-size: 12px; text-transform: uppercase; font-weight: bold;">Sentiment Score</p>
                <p style="margin: 5px 0 0 0; font-size: 18px; color: #667eea; font-weight: bold;">${(data.sentimentScore * 100).toFixed(1)}%</p>
              </div>
              
              <div>
                <p style="margin: 0; color: #666; font-size: 12px; text-transform: uppercase; font-weight: bold;">Engagement Score</p>
                <p style="margin: 5px 0 0 0; font-size: 18px; color: #764ba2; font-weight: bold;">${(data.engagementScore * 100).toFixed(1)}%</p>
              </div>
              
              <div>
                <p style="margin: 0; color: #666; font-size: 12px; text-transform: uppercase; font-weight: bold;">Inclusivity Score</p>
                <p style="margin: 5px 0 0 0; font-size: 18px; color: #667eea; font-weight: bold;">${(data.inclusivityScore * 100).toFixed(1)}%</p>
              </div>
            </div>
          </div>
          
          <div style="background: #e8f5e9; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4caf50;">
            <p style="margin: 0; color: #2e7d32; font-weight: bold;">✓ Full analysis report is attached to this email</p>
            <p style="margin: 5px 0 0 0; color: #558b2f; font-size: 14px;">Download the PDF to view detailed insights and recommendations</p>
          </div>
          
          <p style="color: #666; font-size: 14px; margin: 20px 0 0 0;">
            Thank you for using ChorusCall.ai. For questions or support, please contact our team.
          </p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: process.env.EMAIL_FROM || "noreply@choruscall.ai",
      to: data.userEmail,
      subject: `✅ Recording Analysis Complete: ${data.recordingName}`,
      html: htmlContent,
      attachments: data.pdfBuffer
        ? [
            {
              filename: `${data.recordingName}_report.pdf`,
              content: data.pdfBuffer,
              contentType: "application/pdf",
            },
          ]
        : [],
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email] Notification sent to ${data.userEmail}:`, info.messageId);
    return true;
  } catch (error) {
    console.error("[Email] Failed to send notification:", error);
    return false;
  }
}

export async function sendBatchProcessingNotification(
  userEmail: string,
  totalRecordings: number,
  completedRecordings: number,
  failedRecordings: number
): Promise<boolean> {
  try {
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 28px;">📦 Batch Processing Complete</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Your batch of ${totalRecordings} recordings has been processed</p>
        </div>
        
        <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e0e0e0;">
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #667eea; margin-top: 0;">Processing Summary</h3>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px;">
              <div style="text-align: center; padding: 15px; background: #e8f5e9; border-radius: 8px;">
                <p style="margin: 0; color: #666; font-size: 12px; text-transform: uppercase; font-weight: bold;">Completed</p>
                <p style="margin: 10px 0 0 0; font-size: 24px; color: #4caf50; font-weight: bold;">${completedRecordings}</p>
              </div>
              
              <div style="text-align: center; padding: 15px; background: #fff3e0; border-radius: 8px;">
                <p style="margin: 0; color: #666; font-size: 12px; text-transform: uppercase; font-weight: bold;">Total</p>
                <p style="margin: 10px 0 0 0; font-size: 24px; color: #ff9800; font-weight: bold;">${totalRecordings}</p>
              </div>
              
              <div style="text-align: center; padding: 15px; background: #ffebee; border-radius: 8px;">
                <p style="margin: 0; color: #666; font-size: 12px; text-transform: uppercase; font-weight: bold;">Failed</p>
                <p style="margin: 10px 0 0 0; font-size: 24px; color: #f44336; font-weight: bold;">${failedRecordings}</p>
              </div>
            </div>
          </div>
          
          <p style="color: #666; font-size: 14px; margin: 20px 0 0 0;">
            All recordings have been processed. Log in to your dashboard to view detailed results for each recording.
          </p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: process.env.EMAIL_FROM || "noreply@choruscall.ai",
      to: userEmail,
      subject: `📦 Batch Processing Complete: ${completedRecordings}/${totalRecordings} recordings`,
      html: htmlContent,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email] Batch notification sent to ${userEmail}:`, info.messageId);
    return true;
  } catch (error) {
    console.error("[Email] Failed to send batch notification:", error);
    return false;
  }
}
