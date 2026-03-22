export interface BrandingConfig {
  userId: number;
  companyName: string;
  companyLogo?: string;
  primaryColor: string;
  secondaryColor: string;
  emailFooter: string;
  emailSignature: string;
}

export function generateBrandedEmailTemplate(branding: BrandingConfig, content: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <!-- Header with branding -->
      <div style="background: linear-gradient(135deg, ${branding.primaryColor} 0%, ${branding.secondaryColor} 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0;">
        ${
          branding.companyLogo
            ? `<img src="${branding.companyLogo}" alt="${branding.companyName}" style="max-height: 50px; margin-bottom: 15px;" />`
            : ""
        }
        <h1 style="margin: 0; font-size: 28px;">${branding.companyName}</h1>
      </div>
      
      <!-- Content -->
      <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e0e0e0;">
        ${content}
        
        <!-- Footer -->
        <div style="border-top: 1px solid #e0e0e0; margin-top: 30px; padding-top: 20px; font-size: 12px; color: #666;">
          <p style="margin: 0;">${branding.emailFooter}</p>
          <p style="margin: 10px 0 0 0;">${branding.emailSignature}</p>
        </div>
      </div>
    </div>
  `;
}

export function generateCompletionEmailContent(
  recordingName: string,
  sentimentScore: number,
  engagementScore: number,
  inclusivityScore: number
): string {
  return `
    <h2 style="color: #333; margin-top: 0;">✅ Recording Analysis Complete</h2>
    <p style="color: #666;">Your recording "<strong>${recordingName}</strong>" has been successfully processed.</p>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin-top: 0;">Analysis Results</h3>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px;">
        <div style="text-align: center;">
          <p style="margin: 0; color: #666; font-size: 12px; text-transform: uppercase; font-weight: bold;">Sentiment</p>
          <p style="margin: 10px 0 0 0; font-size: 20px; font-weight: bold; color: #667eea;">${(sentimentScore * 100).toFixed(1)}%</p>
        </div>
        
        <div style="text-align: center;">
          <p style="margin: 0; color: #666; font-size: 12px; text-transform: uppercase; font-weight: bold;">Engagement</p>
          <p style="margin: 10px 0 0 0; font-size: 20px; font-weight: bold; color: #764ba2;">${(engagementScore * 100).toFixed(1)}%</p>
        </div>
        
        <div style="text-align: center;">
          <p style="margin: 0; color: #666; font-size: 12px; text-transform: uppercase; font-weight: bold;">Inclusivity</p>
          <p style="margin: 10px 0 0 0; font-size: 20px; font-weight: bold; color: #667eea;">${(inclusivityScore * 100).toFixed(1)}%</p>
        </div>
      </div>
    </div>
    
    <p style="color: #666;">Full analysis report is attached to this email. Download the PDF to view detailed insights and recommendations.</p>
  `;
}

export function generateBatchEmailContent(totalRecordings: number, completedRecordings: number, failedRecordings: number): string {
  return `
    <h2 style="color: #333; margin-top: 0;">📦 Batch Processing Complete</h2>
    <p style="color: #666;">Your batch of <strong>${totalRecordings}</strong> recordings has been processed.</p>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin-top: 0;">Processing Summary</h3>
      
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
    
    <p style="color: #666;">All recordings have been processed. Log in to your dashboard to view detailed results for each recording.</p>
  `;
}
