import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Home, Users, FileAudio, Clock, TrendingUp, BarChart3 } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  // Fetch recordings for analytics
  const { data: recordings } = trpc.recordings.list.useQuery();

  // Check if user is admin
  const isAdmin = user?.role === "admin";

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
        <Card className="p-8 max-w-md">
          <h2 className="text-2xl font-bold mb-4">Login Required</h2>
          <p className="text-gray-600 mb-6">Please log in to access the admin dashboard.</p>
          <Button className="w-full">Log In</Button>
        </Card>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
        <Card className="p-8 max-w-md text-center">
          <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-6">You don't have permission to access the admin dashboard.</p>
          <Button onClick={() => navigate("/")} className="w-full">
            Go Home
          </Button>
        </Card>
      </div>
    );
  }

  // Calculate metrics
  const totalRecordings = recordings?.length || 0;
  const completedRecordings = recordings?.filter((r) => r.processingStatus === "completed").length || 0;
  const processingRecordings = recordings?.filter((r) => r.processingStatus === "processing").length || 0;
  const failedRecordings = recordings?.filter((r) => r.processingStatus === "failed").length || 0;

  // Mock data for charts
  const volumeData = [
    { day: "Mon", recordings: 12 },
    { day: "Tue", recordings: 19 },
    { day: "Wed", recordings: 15 },
    { day: "Thu", recordings: 22 },
    { day: "Fri", recordings: 28 },
    { day: "Sat", recordings: 8 },
    { day: "Sun", recordings: 5 },
  ];

  const processingTimeData = [
    { service: "Transcription", time: 45 },
    { service: "Sentiment", time: 12 },
    { service: "Engagement", time: 28 },
    { service: "Inclusivity", time: 15 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          </div>
          <Button variant="outline" onClick={() => navigate("/")} className="text-white border-white hover:bg-white hover:text-slate-900">
            <Home className="w-4 h-4 mr-2" />
            Home
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 font-medium">Total Recordings</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{totalRecordings}</p>
              </div>
              <FileAudio className="w-10 h-10 text-blue-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 font-medium">Completed</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{completedRecordings}</p>
              </div>
              <TrendingUp className="w-10 h-10 text-green-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-orange-50 to-yellow-50 border border-orange-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 font-medium">Processing</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{processingRecordings}</p>
              </div>
              <Clock className="w-10 h-10 text-orange-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-red-50 to-pink-50 border border-red-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 font-medium">Failed</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{failedRecordings}</p>
              </div>
              <Users className="w-10 h-10 text-red-600 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recording Volume Chart */}
          <Card className="p-6 bg-white border border-gray-200 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Recording Volume (Weekly)</h3>
            <div style={{ height: "300px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={volumeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="recordings" stroke="#06b6d4" strokeWidth={2} dot={{ fill: "#06b6d4", r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Processing Time Chart */}
          <Card className="p-6 bg-white border border-gray-200 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Avg Processing Time (seconds)</h3>
            <div style={{ height: "300px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={processingTimeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="service" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="time" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="p-6 bg-white border border-gray-200 shadow-sm mt-8">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Recent Recordings</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Recording</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Uploaded</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Size</th>
                </tr>
              </thead>
              <tbody>
                {recordings?.slice(0, 5).map((recording) => (
                  <tr key={recording.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-900 font-medium">{recording.fileName}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          recording.processingStatus === "completed"
                            ? "bg-green-100 text-green-700"
                            : recording.processingStatus === "processing"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {recording.processingStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{new Date(recording.uploadedAt).toLocaleString()}</td>
                    <td className="py-3 px-4 text-gray-600">{(recording.fileSizeBytes / 1024 / 1024).toFixed(2)} MB</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
