import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, LogOut, Users, Activity, TrendingUp, Clock, AlertCircle, Bell, Download, Settings, FileText, Download as DownloadIcon } from "lucide-react";
import { useState } from "react";
import { WebhookManager } from "@/components/WebhookManager";
import { ReportTemplateEditor } from "@/components/ReportTemplateEditor";
import { AnomalyDetectionDashboard } from "@/components/AnomalyDetectionDashboard";

export default function AdminEnhancedDashboard() {
  const { user, isAuthenticated, loading, logout } = useAuth({ redirectOnUnauthenticated: true });
  const [selectedOperatorId, setSelectedOperatorId] = useState<number | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [exportFormat, setExportFormat] = useState<"csv" | "html">("csv");
  const [activeTab, setActiveTab] = useState<"overview" | "webhooks" | "reports" | "anomalies">("overview");

  // Mock notifications
  const [notifications] = useState([
    { id: 1, title: "Large Upload", message: "Graham uploaded a 500MB file", severity: "info", time: "2 hours ago", isRead: false },
    { id: 2, title: "Processing Failed", message: "Recording failed to process", severity: "critical", time: "1 hour ago", isRead: false },
    { id: 3, title: "Quota Warning", message: "Judith is approaching monthly quota", severity: "warning", time: "30 minutes ago", isRead: true },
  ]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 max-w-md">
          <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>
          <p className="text-gray-600 mb-6">You must be logged in to access the admin dashboard.</p>
          <Button onClick={() => window.location.href = "/"} className="w-full">
            Return to Home
          </Button>
        </Card>
      </div>
    );
  }

  const operators = [
    { id: 1, name: "Graham", email: "graham@chorusai.demo", role: "editor", recordings: 12, actions: 45 },
    { id: 2, name: "Judith", email: "judith@chorusai.demo", role: "view-only", recordings: 8, actions: 32 },
    { id: 3, name: "Irene", email: "irene@chorusai.demo", role: "editor", recordings: 15, actions: 58 },
    { id: 4, name: "Denae", email: "denae@chorusai.demo", role: "admin", recordings: 6, actions: 24 },
  ];

  const selectedOperator = operators.find(op => op.id === selectedOperatorId);

  const handleExportAuditLogs = async () => {
    // This would call trpc.admin.exportAuditLogsCSV or exportAuditLogsHTML
    console.log(`Exporting audit logs as ${exportFormat}`);
    // Generate download link
    const filename = `audit-logs-${new Date().toISOString().split("T")[0]}.${exportFormat}`;
    const element = document.createElement("a");
    element.setAttribute("href", "data:text/plain;charset=utf-8," + encodeURIComponent("Mock audit log data"));
    element.setAttribute("download", filename);
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
            <p className="text-slate-600 mt-1">Operator Management & Audit Control</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <Bell className="w-6 h-6" />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg p-4 z-20">
                  <h3 className="font-semibold mb-3">Notifications</h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={`p-3 rounded-lg ${notif.severity === "critical" ? "bg-red-50" : notif.severity === "warning" ? "bg-yellow-50" : "bg-blue-50"}`}
                      >
                        <p className="font-semibold text-sm">{notif.title}</p>
                        <p className="text-xs text-gray-600 mt-1">{notif.message}</p>
                        <p className="text-xs text-gray-500 mt-2">{notif.time}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <Button
              variant="outline"
              onClick={logout}
              className="flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8 border-b border-slate-200">
          {[
            { id: "overview", label: "Overview" },
            { id: "webhooks", label: "Webhooks" },
            { id: "reports", label: "Reports" },
            { id: "anomalies", label: "Anomalies" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-3 font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "overview" && (
          <>
        {/* Export Controls */}
        <Card className="p-6 bg-white mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Export Audit Logs</h2>
              <p className="text-sm text-slate-600 mt-1">Download audit logs for compliance and reporting</p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value as "csv" | "html")}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              >
                <option value="csv">CSV Format</option>
                <option value="html">HTML Report</option>
              </select>
              <Button
                onClick={handleExportAuditLogs}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
              >
                <DownloadIcon className="w-4 h-4" />
                Export
              </Button>
            </div>
          </div>
        </Card>

        {/* Overall Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Operators</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{operators.length}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Recordings</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{operators.reduce((sum, op) => sum + op.recordings, 0)}</p>
              </div>
              <Activity className="w-8 h-8 text-green-500 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Actions</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{operators.reduce((sum, op) => sum + op.actions, 0)}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-500 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Alerts</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{unreadCount}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-orange-500 opacity-20" />
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-3 gap-8">
          {/* Operators List with Role Management */}
          <div className="col-span-1">
            <Card className="p-6 bg-white">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Operators</h2>
              <div className="space-y-2">
                {operators.map((operator) => (
                  <button
                    key={operator.id}
                    onClick={() => setSelectedOperatorId(operator.id)}
                    className={`w-full text-left p-3 rounded-lg transition-all ${
                      selectedOperatorId === operator.id
                        ? "bg-blue-50 border-2 border-blue-300"
                        : "bg-slate-50 border border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-900">{operator.name}</p>
                        <p className="text-xs text-slate-600">{operator.email}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded font-semibold ${
                        operator.role === "admin" ? "bg-red-100 text-red-700" :
                        operator.role === "editor" ? "bg-blue-100 text-blue-700" :
                        "bg-gray-100 text-gray-700"
                      }`}>
                        {operator.role}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* Operator Details & Role Management */}
          <div className="col-span-2 space-y-6">
            {selectedOperator ? (
              <>
                {/* Operator Stats */}
                <Card className="p-6 bg-white">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-slate-900">{selectedOperator.name}'s Profile</h2>
                    <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                      <Settings className="w-5 h-5 text-slate-600" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm text-slate-600">Recordings</p>
                      <p className="text-2xl font-bold text-blue-600 mt-1">{selectedOperator.recordings}</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <p className="text-sm text-slate-600">Actions</p>
                      <p className="text-2xl font-bold text-green-600 mt-1">{selectedOperator.actions}</p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <p className="text-sm text-slate-600">Current Role</p>
                      <p className="text-sm font-semibold text-purple-600 mt-1 capitalize">{selectedOperator.role}</p>
                    </div>
                  </div>
                </Card>

                {/* Role Management */}
                <Card className="p-6 bg-white">
                  <h3 className="text-lg font-bold text-slate-900 mb-4">Update Role</h3>
                  <div className="space-y-3">
                    {["view-only", "editor", "admin"].map((role) => (
                      <label key={role} className="flex items-center p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
                        <input
                          type="radio"
                          name="role"
                          value={role}
                          checked={selectedOperator.role === role}
                          onChange={() => console.log(`Update ${selectedOperator.name} to ${role}`)}
                          className="w-4 h-4"
                        />
                        <div className="ml-3">
                          <p className="font-semibold text-slate-900 capitalize">{role}</p>
                          <p className="text-xs text-slate-600">
                            {role === "view-only" && "Can only view recordings and reports"}
                            {role === "editor" && "Can upload, analyze, and export recordings"}
                            {role === "admin" && "Full access including operator management"}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                  <Button className="w-full mt-4 bg-blue-600 hover:bg-blue-700">
                    Save Changes
                  </Button>
                </Card>
              </>
            ) : (
              <Card className="p-12 bg-white text-center">
                <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-600">Select an operator to manage their role</p>
              </Card>
            )}
          </div>
        </div>
          </>
        )}

        {activeTab === "webhooks" && <WebhookManager />}
        {activeTab === "reports" && <ReportTemplateEditor />}
        {activeTab === "anomalies" && <AnomalyDetectionDashboard />}
      </div>
    </div>
  );
}
