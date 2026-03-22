import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, TrendingUp, Zap, Shield, Clock } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function RateLimitMonitoring() {
  const [refreshInterval, setRefreshInterval] = useState(30000); // 30 seconds

  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = trpc.rateLimit.getStats.useQuery();
  const { data: alerts, isLoading: alertsLoading, refetch: refetchAlerts } = trpc.rateLimit.getAlerts.useQuery({
    limit: 20,
  });

  // Auto-refresh stats
  useEffect(() => {
    const interval = setInterval(() => {
      refetchStats();
      refetchAlerts();
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [refreshInterval, refetchStats, refetchAlerts]);

  const getSeverityColor = (severity: string) => {
    const colors: { [key: string]: string } = {
      info: "bg-blue-100 text-blue-800",
      warning: "bg-yellow-100 text-yellow-800",
      critical: "bg-red-100 text-red-800",
    };
    return colors[severity] || colors.info;
  };

  const getSeverityIcon = (severity: string) => {
    if (severity === "critical") return <AlertCircle className="w-4 h-4" />;
    if (severity === "warning") return <TrendingUp className="w-4 h-4" />;
    return <Clock className="w-4 h-4" />;
  };

  // Prepare chart data
  const endpointData = stats?.topEndpoints || [];
  const utilizationData = [
    { name: "Used", value: stats?.requestsLastHour || 0, fill: "#06b6d4" },
    { name: "Available", value: Math.max(0, 100 - (stats?.requestsLastHour || 0)), fill: "#e2e8f0" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Rate Limit Monitoring</h1>
          <p className="text-slate-600">Monitor API usage, rate limits, and alerts in real-time</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6 bg-gradient-to-br from-cyan-50 to-cyan-100 border-cyan-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-cyan-600 font-medium mb-1">Requests (Last Hour)</p>
                <p className="text-3xl font-bold text-cyan-900">{stats?.requestsLastHour || 0}</p>
              </div>
              <Zap className="w-8 h-8 text-cyan-600 opacity-50" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium mb-1">Requests (Last Day)</p>
                <p className="text-3xl font-bold text-purple-900">{stats?.requestsLastDay || 0}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-600 opacity-50" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 font-medium mb-1">Alerts (Last Day)</p>
                <p className="text-3xl font-bold text-orange-900">{stats?.alertsLastDay || 0}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-orange-600 opacity-50" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-red-50 to-red-100 border-red-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600 font-medium mb-1">Critical Alerts</p>
                <p className="text-3xl font-bold text-red-900">{stats?.criticalAlerts || 0}</p>
              </div>
              <Shield className="w-8 h-8 text-red-600 opacity-50" />
            </div>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Top Endpoints */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Top Endpoints</h3>
            {endpointData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={endpointData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="endpoint" angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#06b6d4" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-slate-600 text-center py-8">No endpoint data available</p>
            )}
          </Card>

          {/* Utilization */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Rate Limit Utilization</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={utilizationData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {utilizationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Recent Alerts */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Recent Alerts</h3>

          {alertsLoading ? (
            <div className="text-center py-8 text-slate-600">Loading alerts...</div>
          ) : alerts && alerts.length > 0 ? (
            <div className="space-y-3">
              {alerts.map((alert: any) => (
                <div key={alert.id} className={`p-4 rounded-lg border-l-4 ${getSeverityColor(alert.severity)}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      {getSeverityIcon(alert.severity)}
                      <div>
                        <p className="font-medium text-slate-900">{alert.alertType}</p>
                        <p className="text-sm text-slate-600 mt-1">
                          {alert.endpoint && `Endpoint: ${alert.endpoint}`}
                          {alert.requestCount && ` • Requests: ${alert.requestCount}`}
                          {alert.percentageUsed && ` • Usage: ${alert.percentageUsed}%`}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {new Date(alert.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <Badge className={getSeverityColor(alert.severity)}>{alert.severity}</Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-600">No alerts in the last 24 hours</div>
          )}
        </Card>

        {/* Info Box */}
        <Card className="p-6 mt-8 bg-blue-50 border-blue-200">
          <div className="flex gap-4">
            <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">Rate Limiting Information</h4>
              <p className="text-sm text-blue-800">
                Rate limits are enforced per user and per IP address to ensure fair resource allocation. If you exceed
                your limits, requests will be throttled or blocked temporarily. Contact support for higher limits.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
