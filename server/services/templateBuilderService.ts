import { ReportTemplate, InsertReportTemplate } from "../drizzle/schema-templates";

/**
 * Template Builder Service
 * Handles creation, editing, and preview generation of custom report templates
 */

export interface TemplateConfig {
  name: string;
  description?: string;
  companyName?: string;
  logoUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  includeMetrics: {
    sentiment: boolean;
    engagement: boolean;
    inclusivity: boolean;
    speakers: boolean;
    trends: boolean;
    recommendations: boolean;
  };
  sections: Array<{
    id: string;
    type: "header" | "sentiment" | "engagement" | "inclusivity" | "speakers" | "trends" | "recommendations" | "custom";
    title: string;
    order: number;
    visible: boolean;
    customContent?: string;
  }>;
}

export class TemplateBuilderService {
  /**
   * Generate HTML preview for a template
   */
  static generatePreviewHtml(template: TemplateConfig, sampleData: any): string {
    const colors = {
      primary: template.primaryColor || "#0891b2",
      secondary: template.secondaryColor || "#06b6d4",
      accent: template.accentColor || "#00d9ff",
    };

    let html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; padding: 20px; }
          .container { max-width: 800px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); overflow: hidden; }
          .header { background: linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%); color: white; padding: 40px; text-align: center; }
          .header h1 { font-size: 28px; margin-bottom: 10px; }
          .header p { font-size: 14px; opacity: 0.9; }
          .company-info { display: flex; align-items: center; justify-content: space-between; padding: 20px 40px; border-bottom: 1px solid #e5e5e5; }
          .company-logo { max-width: 150px; max-height: 50px; }
          .company-name { font-size: 18px; font-weight: bold; color: ${colors.primary}; }
          .section { padding: 30px 40px; border-bottom: 1px solid #e5e5e5; }
          .section:last-child { border-bottom: none; }
          .section h2 { font-size: 20px; color: ${colors.primary}; margin-bottom: 15px; }
          .metric-card { background: #f9f9f9; padding: 15px; border-radius: 6px; margin-bottom: 10px; border-left: 4px solid ${colors.accent}; }
          .metric-label { font-size: 12px; color: #666; text-transform: uppercase; font-weight: 600; }
          .metric-value { font-size: 24px; font-weight: bold; color: ${colors.primary}; margin-top: 5px; }
          .chart-placeholder { background: linear-gradient(135deg, ${colors.primary}20 0%, ${colors.secondary}20 100%); height: 200px; border-radius: 6px; display: flex; align-items: center; justify-content: center; color: #999; }
          .footer { background: #f5f5f5; padding: 20px 40px; text-align: center; font-size: 12px; color: #666; }
          .recommendation { background: ${colors.accent}15; padding: 15px; border-radius: 6px; margin-bottom: 10px; border-left: 4px solid ${colors.accent}; }
          .recommendation strong { color: ${colors.primary}; }
        </style>
      </head>
      <body>
        <div class="container">
    `;

    // Header section
    html += `
      <div class="header">
        <h1>📊 ${template.name}</h1>
        <p>Automated Report - ${new Date().toLocaleDateString()}</p>
      </div>
    `;

    // Company info
    if (template.companyName || template.logoUrl) {
      html += `
        <div class="company-info">
          ${template.logoUrl ? `<img src="${template.logoUrl}" alt="Company Logo" class="company-logo">` : ""}
          ${template.companyName ? `<div class="company-name">${template.companyName}</div>` : ""}
        </div>
      `;
    }

    // Sections
    const sortedSections = template.sections.sort((a, b) => a.order - b.order);

    for (const section of sortedSections) {
      if (!section.visible) continue;

      html += `<div class="section">`;
      html += `<h2>${section.title}</h2>`;

      switch (section.type) {
        case "sentiment":
          if (template.includeMetrics.sentiment) {
            html += `
              <div class="metric-card">
                <div class="metric-label">Overall Sentiment</div>
                <div class="metric-value">Positive (78%)</div>
              </div>
              <div class="chart-placeholder">Sentiment Distribution Chart</div>
            `;
          }
          break;

        case "engagement":
          if (template.includeMetrics.engagement) {
            html += `
              <div class="metric-card">
                <div class="metric-label">Engagement Score</div>
                <div class="metric-value">8.2/10</div>
              </div>
              <div class="chart-placeholder">Engagement Timeline</div>
            `;
          }
          break;

        case "inclusivity":
          if (template.includeMetrics.inclusivity) {
            html += `
              <div class="metric-card">
                <div class="metric-label">Voice Equity Score</div>
                <div class="metric-value">7.5/10</div>
              </div>
              <div class="chart-placeholder">Speaker Distribution</div>
            `;
          }
          break;

        case "speakers":
          if (template.includeMetrics.speakers) {
            html += `
              <div class="metric-card">
                <div class="metric-label">Total Speakers</div>
                <div class="metric-value">5</div>
              </div>
              <div class="chart-placeholder">Speaker Participation Chart</div>
            `;
          }
          break;

        case "trends":
          if (template.includeMetrics.trends) {
            html += `
              <div class="chart-placeholder">Sentiment & Engagement Trends</div>
            `;
          }
          break;

        case "recommendations":
          if (template.includeMetrics.recommendations) {
            html += `
              <div class="recommendation">
                <strong>✓ Recommendation:</strong> Increase speaker participation from quieter team members
              </div>
              <div class="recommendation">
                <strong>✓ Recommendation:</strong> Monitor sentiment dips during technical discussions
              </div>
            `;
          }
          break;

        case "custom":
          if (section.customContent) {
            html += `<div>${section.customContent}</div>`;
          }
          break;
      }

      html += `</div>`;
    }

    // Footer
    html += `
      <div class="footer">
        <p>Generated by ChorusCall.ai | ${new Date().toLocaleString()}</p>
      </div>
    `;

    html += `
        </div>
      </body>
      </html>
    `;

    return html;
  }

  /**
   * Get default template sections
   */
  static getDefaultSections(): TemplateConfig["sections"] {
    return [
      {
        id: "header",
        type: "header",
        title: "Report Header",
        order: 1,
        visible: true,
      },
      {
        id: "sentiment",
        type: "sentiment",
        title: "Sentiment Analysis",
        order: 2,
        visible: true,
      },
      {
        id: "engagement",
        type: "engagement",
        title: "Engagement Metrics",
        order: 3,
        visible: true,
      },
      {
        id: "inclusivity",
        type: "inclusivity",
        title: "Inclusivity & Voice Equity",
        order: 4,
        visible: true,
      },
      {
        id: "speakers",
        type: "speakers",
        title: "Speaker Analytics",
        order: 5,
        visible: true,
      },
      {
        id: "recommendations",
        type: "recommendations",
        title: "AI Recommendations",
        order: 6,
        visible: true,
      },
    ];
  }

  /**
   * Validate template configuration
   */
  static validateTemplate(template: TemplateConfig): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!template.name || template.name.trim().length === 0) {
      errors.push("Template name is required");
    }

    if (!template.sections || template.sections.length === 0) {
      errors.push("At least one section must be included");
    }

    const metricsEnabled = Object.values(template.includeMetrics).some((v) => v);
    if (!metricsEnabled) {
      errors.push("At least one metric must be enabled");
    }

    if (template.primaryColor && !/^#[0-9A-F]{6}$/i.test(template.primaryColor)) {
      errors.push("Primary color must be a valid hex color");
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Create a new template
   */
  static createTemplate(config: TemplateConfig): InsertReportTemplate {
    const validation = this.validateTemplate(config);
    if (!validation.valid) {
      throw new Error(`Template validation failed: ${validation.errors.join(", ")}`);
    }

    return {
      name: config.name,
      description: config.description,
      companyName: config.companyName,
      logoUrl: config.logoUrl,
      primaryColor: config.primaryColor || "#0891b2",
      secondaryColor: config.secondaryColor || "#06b6d4",
      accentColor: config.accentColor || "#00d9ff",
      includeMetrics: config.includeMetrics,
      sections: config.sections,
      isDefault: false,
      isPublic: false,
    } as InsertReportTemplate;
  }
}
