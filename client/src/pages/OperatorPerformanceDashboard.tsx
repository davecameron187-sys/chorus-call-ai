import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, Clock, CheckCircle2, AlertCircle, Download, Filter, LogOut } from "lucide-react";
import { useState } from "react";

export default function OperatorPerformanceDashboard() {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d">("7d");

  // Mock performance data
  const performanceData = [
    { date: "Mar 16", recordings: 12, avgTime: 45, successRate: 98 },
    { date: "Mar 17", recordings: 15, avgTime: 42, successRate: 99 },
    { date: "Mar 18", recordings: 10, avgTime: 48, successRate: 97 },
    { date: "Mar 19", recordings: 18, avgTime: 40, successRate: 100 },
    { date: "Mar 20", recordings: 14, avgTime: 46, successRate: 98 },
    { date: "Mar 21", recordings: 16, avgTime: 43, successRate: 99 },
    { date: "Mar 22", recordings: 13, avgTime: 44, successRate: 98 },
  ];

  const operatorStats = [
    { name: "Graham", recordings: 98, avgTime: 44, successRate: 98.5, uploads: 102, downloads: 87 },
    { name: "Judith", recordings: 76, avgTime: 48, successRate: 97.2, uploads: 79, downloads: 65 },
    { name: "Irene", recordings: 112, avgTime: 41, successRate: 99.1, uploads: 115, downloads: 98 },
    { name: "Denae", recordings: 54, avgTime: 50, successRate: 96.8, uploads: 56, downloads: 42 },
  ];

  const successRateData = [
    { name: "Success", value: 98.5 },
    { name: "Failed", value: 1.5 },
  ];

  const COLORS = ["#10b981", "#ef4444"];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Performance Dashboard</h1>
            <p className="text-slate-600 mt-1">Operator metrics and productivity analytics</p>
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

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Time Range Filter */}
        <Card className="p-4 bg-white mb-6 flex items-center gap-3">
          <Filter className="w-5 h-5 text-slate-600" />
          <span className="text-sm font-medium text-slate-700">Time Range:</span>
          {["7d", "30d", "90d"].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range as "7d" | "30d" | "90d")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeRange === range
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {range === "7d" ? "Last 7 Days" : range === "30d" ? "Last 30 Days" : "Last 90 Days"}
            </button>
          ))}
        </Card>

        {/* Key Metrics */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Recordings</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">340</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-500 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Avg Processing Time</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">44s</p>
              </div>
              <Clock className="w-8 h-8 text-green-500 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Success Rate</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">98.5%</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-emerald-500 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Failed</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">5</p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-500 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          {/* Recordings Over Time */}
          <Card className="p-6 bg-white">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Recordings Processed</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="recordings" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Success Rate */}
          <Card className="p-6 bg-white">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Success Rate Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={successRateData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {COLORS.map((color, index) => (
                    <Cell key={`cell-${index}`} fill={color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Operator Comparison */}
        <Card className="p-6 bg-white mb-8">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Operator Performance Comparison</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Operator</th>
                  <th className="text-right py-3 px-4 font-semibold text-slate-700">Recordings</th>
                  <th className="text-right py-3 px-4 font-semibold text-slate-700">Avg Time</th>
                  <th className="text-right py-3 px-4 font-semibold text-slate-700">Success Rate</th>
                  <th className="text-right py-3 px-4 font-semibold text-slate-700">Uploads</th>
                  <th className="text-right py-3 px-4 font-semibold text-slate-700">Downloads</th>
                </tr>
              </thead>
              <tbody>
                {operatorStats.map((operator) => (
                  <tr key={operator.name} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-slate-900">{operator.name}</td>
                    <td className="text-right py-3 px-4 text-slate-600">{operator.recordings}</td>
                    <td className="text-right py-3 px-4 text-slate-600">{operator.avgTime}s</td>
                    <td className="text-right py-3 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {operator.successRate}%
                      </span>
                    </td>
                    <td className="text-right py-3 px-4 text-slate-600">{operator.uploads}</td>
                    <td className="text-right py-3 px-4 text-slate-600">{operator.downloads}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Export Button */}
        <div className="flex justify-end">
          <Button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700">
            <Download className="w-4 h-4" />
            Export Report
          </Button>
        </div>
      </div>
    </div>
  );
}
