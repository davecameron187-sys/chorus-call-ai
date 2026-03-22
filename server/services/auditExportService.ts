import { AuditLog } from "../../drizzle/schema";

/**
 * Export audit logs to CSV format
 */
export function exportAuditLogsToCSV(auditLogs: AuditLog[]): string {
  const headers = ["ID", "User ID", "Action", "Resource Type", "Resource ID", "Resource Name", "Status", "Created At"];
  const rows = auditLogs.map((log) => [
    log.id,
    log.userId,
    log.action,
    log.resourceType,
    log.resourceId || "",
    log.resourceName || "",
    log.status,
    log.createdAt?.toISOString() || "",
  ]);

  // Escape CSV values
  const escapeCsvValue = (value: any) => {
    const stringValue = String(value);
    if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }
    return stringValue;
  };

  const csvContent = [
    headers.map(escapeCsvValue).join(","),
    ...rows.map((row) => row.map(escapeCsvValue).join(",")),
  ].join("\n");

  return csvContent;
}

/**
 * Generate audit log summary statistics
 */
export function generateAuditSummary(auditLogs: AuditLog[]) {
  const summary = {
    totalActions: auditLogs.length,
    successCount: auditLogs.filter((log) => log.status === "success").length,
    failureCount: auditLogs.filter((log) => log.status === "failure").length,
    actionBreakdown: {} as Record<string, number>,
    resourceBreakdown: {} as Record<string, number>,
    dateRange: {
      start: auditLogs.length > 0 ? auditLogs[auditLogs.length - 1].createdAt : null,
      end: auditLogs.length > 0 ? auditLogs[0].createdAt : null,
    },
  };

  auditLogs.forEach((log) => {
    summary.actionBreakdown[log.action] = (summary.actionBreakdown[log.action] || 0) + 1;
    summary.resourceBreakdown[log.resourceType] = (summary.resourceBreakdown[log.resourceType] || 0) + 1;
  });

  return summary;
}

/**
 * Generate HTML report for audit logs
 */
export function generateAuditHTMLReport(auditLogs: AuditLog[], operatorName: string): string {
  const summary = generateAuditSummary(auditLogs);

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Audit Report - ${operatorName}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
    .header { background: #2c3e50; color: white; padding: 20px; border-radius: 5px; margin-bottom: 20px; }
    .header h1 { margin: 0; }
    .header p { margin: 5px 0 0 0; opacity: 0.9; }
    .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 20px; }
    .stat-card { background: white; padding: 15px; border-radius: 5px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .stat-card h3 { margin: 0 0 10px 0; color: #7f8c8d; font-size: 12px; text-transform: uppercase; }
    .stat-card .value { font-size: 28px; font-weight: bold; color: #2c3e50; }
    .stat-card.success .value { color: #27ae60; }
    .stat-card.failure .value { color: #e74c3c; }
    table { width: 100%; border-collapse: collapse; background: white; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    th { background: #34495e; color: white; padding: 12px; text-align: left; font-weight: 600; }
    td { padding: 12px; border-bottom: 1px solid #ecf0f1; }
    tr:hover { background: #f8f9fa; }
    .status-success { color: #27ae60; font-weight: 600; }
    .status-failure { color: #e74c3c; font-weight: 600; }
    .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #ecf0f1; color: #7f8c8d; font-size: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Audit Report</h1>
    <p>Operator: ${operatorName}</p>
    <p>Generated: ${new Date().toLocaleString()}</p>
  </div>

  <div class="summary">
    <div class="stat-card">
      <h3>Total Actions</h3>
      <div class="value">${summary.totalActions}</div>
    </div>
    <div class="stat-card success">
      <h3>Successful</h3>
      <div class="value">${summary.successCount}</div>
    </div>
    <div class="stat-card failure">
      <h3>Failed</h3>
      <div class="value">${summary.failureCount}</div>
    </div>
    <div class="stat-card">
      <h3>Success Rate</h3>
      <div class="value">${summary.totalActions > 0 ? ((summary.successCount / summary.totalActions) * 100).toFixed(1) : 0}%</div>
    </div>
  </div>

  <h2>Action Details</h2>
  <table>
    <thead>
      <tr>
        <th>Timestamp</th>
        <th>Action</th>
        <th>Resource</th>
        <th>Details</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      ${auditLogs
        .map(
          (log) => `
      <tr>
        <td>${log.createdAt?.toLocaleString() || ""}</td>
        <td>${log.action}</td>
        <td>${log.resourceType}</td>
        <td>${log.resourceName || log.resourceId || "-"}</td>
        <td><span class="status-${log.status}">${log.status}</span></td>
      </tr>
      `
        )
        .join("")}
    </tbody>
  </table>

  <div class="footer">
    <p>This is an automated audit report. Please contact your administrator for more information.</p>
  </div>
</body>
</html>
  `;

  return html;
}
