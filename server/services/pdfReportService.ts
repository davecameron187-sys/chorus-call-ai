/**
 * PDF Report generation service with custom templates
 */

export interface ReportTemplate {
  companyName?: string;
  companyLogo?: string;
  primaryColor: string;
  secondaryColor: string;
  footerText?: string;
  includeCharts: boolean;
  includeSummary: boolean;
  includeOperatorDetails: boolean;
}

export interface ReportData {
  title: string;
  period: string;
  generatedAt: Date;
  summary?: {
    totalRecordings: number;
    averageProcessingTime: number;
    successRate: number;
    totalOperators: number;
  };
  operatorMetrics?: Array<{
    name: string;
    recordings: number;
    avgTime: number;
    successRate: number;
    uploads: number;
    downloads: number;
  }>;
  auditLog?: Array<{
    operator: string;
    action: string;
    timestamp: Date;
    details?: string;
  }>;
}

/**
 * Generate HTML report with custom template
 */
export function generateHTMLReport(data: ReportData, template: ReportTemplate): string {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${data.title}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      color: #333;
      line-height: 1.6;
    }
    
    .container {
      max-width: 900px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    
    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 40px;
      padding-bottom: 20px;
      border-bottom: 3px solid ${template.primaryColor};
    }
    
    .header-left h1 {
      font-size: 32px;
      color: ${template.primaryColor};
      margin-bottom: 5px;
    }
    
    .header-left p {
      color: #666;
      font-size: 14px;
    }
    
    .header-right img {
      max-height: 60px;
      max-width: 200px;
    }
    
    .meta {
      display: flex;
      gap: 30px;
      margin-bottom: 30px;
      padding: 15px;
      background: #f9fafb;
      border-radius: 8px;
    }
    
    .meta-item {
      flex: 1;
    }
    
    .meta-item label {
      display: block;
      font-size: 12px;
      color: #666;
      text-transform: uppercase;
      margin-bottom: 5px;
    }
    
    .meta-item value {
      display: block;
      font-size: 18px;
      font-weight: 600;
      color: ${template.primaryColor};
    }
    
    section {
      margin-bottom: 40px;
    }
    
    h2 {
      font-size: 24px;
      color: ${template.primaryColor};
      margin-bottom: 20px;
      padding-bottom: 10px;
      border-bottom: 2px solid ${template.primaryColor};
    }
    
    .summary-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    
    .card {
      padding: 20px;
      background: #f9fafb;
      border-left: 4px solid ${template.primaryColor};
      border-radius: 4px;
    }
    
    .card-label {
      font-size: 12px;
      color: #666;
      text-transform: uppercase;
      margin-bottom: 8px;
    }
    
    .card-value {
      font-size: 28px;
      font-weight: 700;
      color: ${template.primaryColor};
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }
    
    th {
      background: ${template.primaryColor};
      color: white;
      padding: 12px;
      text-align: left;
      font-weight: 600;
    }
    
    td {
      padding: 12px;
      border-bottom: 1px solid #e5e7eb;
    }
    
    tr:nth-child(even) {
      background: #f9fafb;
    }
    
    .footer {
      margin-top: 60px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      text-align: center;
      color: #666;
      font-size: 12px;
    }
    
    .footer-text {
      margin-bottom: 10px;
    }
    
    .page-break {
      page-break-after: always;
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="header-left">
        <h1>${data.title}</h1>
        <p>Report Period: ${data.period}</p>
      </div>
      ${template.companyLogo ? `<div class="header-right"><img src="${template.companyLogo}" alt="Company Logo"></div>` : ""}
    </header>
    
    <div class="meta">
      <div class="meta-item">
        <label>Generated</label>
        <value>${data.generatedAt.toLocaleString()}</value>
      </div>
      ${template.companyName ? `<div class="meta-item"><label>Company</label><value>${template.companyName}</value></div>` : ""}
    </div>
    
    ${
      template.includeSummary && data.summary
        ? `
    <section>
      <h2>Executive Summary</h2>
      <div class="summary-cards">
        <div class="card">
          <div class="card-label">Total Recordings</div>
          <div class="card-value">${data.summary.totalRecordings}</div>
        </div>
        <div class="card">
          <div class="card-label">Avg Processing Time</div>
          <div class="card-value">${data.summary.averageProcessingTime}s</div>
        </div>
        <div class="card">
          <div class="card-label">Success Rate</div>
          <div class="card-value">${data.summary.successRate}%</div>
        </div>
        <div class="card">
          <div class="card-label">Total Operators</div>
          <div class="card-value">${data.summary.totalOperators}</div>
        </div>
      </div>
    </section>
    `
        : ""
    }
    
    ${
      template.includeOperatorDetails && data.operatorMetrics
        ? `
    <section>
      <h2>Operator Performance</h2>
      <table>
        <thead>
          <tr>
            <th>Operator</th>
            <th>Recordings</th>
            <th>Avg Time</th>
            <th>Success Rate</th>
            <th>Uploads</th>
            <th>Downloads</th>
          </tr>
        </thead>
        <tbody>
          ${data.operatorMetrics
            .map(
              (op) => `
          <tr>
            <td>${op.name}</td>
            <td>${op.recordings}</td>
            <td>${op.avgTime}s</td>
            <td>${op.successRate}%</td>
            <td>${op.uploads}</td>
            <td>${op.downloads}</td>
          </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </section>
    `
        : ""
    }
    
    ${
      data.auditLog
        ? `
    <section>
      <h2>Recent Activity</h2>
      <table>
        <thead>
          <tr>
            <th>Operator</th>
            <th>Action</th>
            <th>Timestamp</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          ${data.auditLog
            .slice(0, 20)
            .map(
              (log) => `
          <tr>
            <td>${log.operator}</td>
            <td>${log.action}</td>
            <td>${log.timestamp.toLocaleString()}</td>
            <td>${log.details || "-"}</td>
          </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </section>
    `
        : ""
    }
    
    <div class="footer">
      ${template.footerText ? `<div class="footer-text">${template.footerText}</div>` : ""}
      <div class="footer-text">ChorusCall.ai - Compliance-Grade AI Transcription Platform</div>
      <div class="footer-text">Generated on ${new Date().toLocaleString()}</div>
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
export function generateCSVReport(data: ReportData): string {
  let csv = `ChorusCall.ai - ${data.title}\n`;
  csv += `Report Period: ${data.period}\n`;
  csv += `Generated: ${data.generatedAt.toLocaleString()}\n\n`;

  if (data.summary) {
    csv += "SUMMARY\n";
    csv += `Total Recordings,${data.summary.totalRecordings}\n`;
    csv += `Average Processing Time,${data.summary.averageProcessingTime}s\n`;
    csv += `Success Rate,${data.summary.successRate}%\n`;
    csv += `Total Operators,${data.summary.totalOperators}\n\n`;
  }

  if (data.operatorMetrics) {
    csv += "OPERATOR PERFORMANCE\n";
    csv += "Operator,Recordings,Avg Time,Success Rate,Uploads,Downloads\n";
    data.operatorMetrics.forEach((op) => {
      csv += `${op.name},${op.recordings},${op.avgTime}s,${op.successRate}%,${op.uploads},${op.downloads}\n`;
    });
    csv += "\n";
  }

  if (data.auditLog) {
    csv += "RECENT ACTIVITY\n";
    csv += "Operator,Action,Timestamp,Details\n";
    data.auditLog.forEach((log) => {
      csv += `${log.operator},${log.action},${log.timestamp.toLocaleString()},"${log.details || ""}"\n`;
    });
  }

  return csv;
}
