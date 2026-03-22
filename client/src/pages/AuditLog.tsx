import { useState } from "react";
import { Home, Download, Filter, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function AuditLog() {
  const [, navigate] = useLocation();
  const [action, setAction] = useState("");
  const [resourceType, setResourceType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const logsQuery = trpc.auditLog.getLogs.useQuery({
    action: action || undefined,
    resourceType: resourceType || undefined,
    startDate: startDate ? new Date(startDate) : undefined,
    endDate: endDate ? new Date(endDate) : undefined,
    limit: 100,
  });

  const statsQuery = trpc.auditLog.getStatistics.useQuery(
    {
      startDate: startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      endDate: endDate ? new Date(endDate) : new Date(),
    },
    {
      enabled: !!startDate || !!endDate,
    }
  );

  const exportMutation = trpc.auditLog.exportLogs.useMutation();

  const handleExport = async () => {
    try {
      const result = await exportMutation.mutateAsync({
        action: action || undefined,
        resourceType: resourceType || undefined,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
      });
      alert("Export ready: " + result.filename);
    } catch (error) {
      alert("Failed to export logs");
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case "upload":
        return "bg-blue-100 text-blue-800";
      case "process":
        return "bg-purple-100 text-purple-800";
      case "export":
        return "bg-green-100 text-green-800";
      case "delete":
        return "bg-red-100 text-red-800";
      case "configure":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Compliance Audit Log</h1>
            <p className="text-cyan-200 mt-2">Track all user actions for compliance and security</p>
          </div>
          <Button variant="outline" onClick={() => navigate("/admin")} className="text-white border-white hover:bg-white hover:text-slate-900">
            <Home className="w-4 h-4 mr-2" />
            Admin
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Filters */}
        <Card className="p-6 bg-white border border-gray-200 shadow-sm mb-6">
          <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filter Logs
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Action</label>
              <select
                value={action}
                onChange={(e) => setAction(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="">All Actions</option>
                <option value="upload">Upload</option>
                <option value="process">Process</option>
                <option value="export">Export</option>
                <option value="delete">Delete</option>
                <option value="configure">Configure</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Resource Type</label>
              <select
                value={resourceType}
                onChange={(e) => setResourceType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="">All Resources</option>
                <option value="recording">Recording</option>
                <option value="analysis">Analysis</option>
                <option value="export">Export</option>
                <option value="integration">Integration</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full"
              />
            </div>

            <div className="flex items-end">
              <Button onClick={handleExport} className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700">
                <Download className="w-4 h-4" />
                Export CSV
              </Button>
            </div>
          </div>
        </Card>

        {/* Statistics */}
        {statsQuery.data && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4 bg-white border border-gray-200 shadow-sm">
              <p className="text-sm text-gray-600">Total Events</p>
              <p className="text-2xl font-bold text-slate-900">{statsQuery.data.totalEvents}</p>
            </Card>
            <Card className="p-4 bg-white border border-gray-200 shadow-sm">
              <p className="text-sm text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-slate-900">{(statsQuery.data.successRate * 100).toFixed(1)}%</p>
            </Card>
            <Card className="p-4 bg-white border border-gray-200 shadow-sm">
              <p className="text-sm text-gray-600">Top Action</p>
              <p className="text-2xl font-bold text-slate-900">{Object.keys(statsQuery.data.eventsByAction)[0] || "N/A"}</p>
            </Card>
            <Card className="p-4 bg-white border border-gray-200 shadow-sm">
              <p className="text-sm text-gray-600">Active Users</p>
              <p className="text-2xl font-bold text-slate-900">{statsQuery.data.topUsers?.length || 0}</p>
            </Card>
          </div>
        )}

        {/* Audit Log Table */}
        <Card className="p-6 bg-white border border-gray-200 shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-4 font-bold text-gray-900">Timestamp</th>
                <th className="text-left py-3 px-4 font-bold text-gray-900">User</th>
                <th className="text-left py-3 px-4 font-bold text-gray-900">Action</th>
                <th className="text-left py-3 px-4 font-bold text-gray-900">Resource</th>
                <th className="text-left py-3 px-4 font-bold text-gray-900">Status</th>
                <th className="text-left py-3 px-4 font-bold text-gray-900">Details</th>
              </tr>
            </thead>
            <tbody>
              {logsQuery.data?.map((log: any, idx: number) => (
                <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-gray-600">{new Date(log.timestamp).toLocaleString()}</td>
                  <td className="py-3 px-4 text-gray-900 font-medium">User {log.userId}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getActionColor(log.action)}`}>{log.action}</span>
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {log.resourceType} #{log.resourceId}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${log.status === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-600 max-w-xs truncate">{JSON.stringify(log.details)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {logsQuery.data?.length === 0 && (
            <div className="text-center py-8 text-gray-600">No audit logs found for the selected filters.</div>
          )}
        </Card>

        {/* Compliance Notes */}
        <Card className="p-6 bg-blue-50 border border-blue-200 shadow-sm mt-6">
          <h3 className="font-bold text-blue-900 mb-3">📋 Compliance Information</h3>
          <div className="text-sm text-blue-800 space-y-2">
            <p>
              <strong>Retention Policy:</strong> Audit logs are retained for 365 days by default. Contact your administrator to modify retention settings.
            </p>
            <p>
              <strong>Compliance Standards:</strong> This audit log supports ISO 27001 and SOC2 compliance requirements by tracking all user actions, timestamps, and outcomes.
            </p>
            <p>
              <strong>Export for Audits:</strong> Use the Export CSV button to generate audit reports for compliance reviews and external audits.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
