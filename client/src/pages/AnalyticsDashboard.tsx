import { Home, Download, TrendingUp, Users, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function AnalyticsDashboard() {
  const [, navigate] = useLocation();
  const analyticsQuery = trpc.analytics.getDashboard.useQuery({ timeRange: "30days" });
  const exportPDFMutation = trpc.analytics.exportPDF.useMutation();
  const exportCSVMutation = trpc.analytics.exportCSV.useMutation();

  const handleExportPDF = async () => {
    try {
      const result = await exportPDFMutation.mutateAsync();
      // In production, trigger PDF download
      alert("PDF export ready");
    } catch (error) {
      alert("Failed to export PDF");
    }
  };

  const handleExportCSV = async () => {
    try {
      const result = await exportCSVMutation.mutateAsync();
      // In production, trigger CSV download
      alert("CSV export ready");
    } catch (error) {
      alert("Failed to export CSV");
    }
  };

  if (analyticsQuery.isLoading) {
    return <div className="p-8">Loading analytics...</div>;
  }

  const data = analyticsQuery.data;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Advanced Analytics</h1>
            <p className="text-cyan-200 mt-2">Sentiment trends, engagement patterns, and inclusivity metrics</p>
          </div>
          <Button variant="outline" onClick={() => navigate("/dashboard")} className="text-white border-white hover:bg-white hover:text-slate-900">
            <Home className="w-4 h-4 mr-2" />
            Dashboard
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Export Buttons */}
        <div className="mb-6 flex gap-3">
          <Button onClick={handleExportPDF} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white">
            <Download className="w-4 h-4" />
            Export as PDF
          </Button>
          <Button onClick={handleExportCSV} variant="outline" className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export as CSV
          </Button>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6 bg-white border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Recordings</p>
                <p className="text-3xl font-bold text-slate-900">{data?.totalRecordings || 0}</p>
              </div>
              <BarChart3 className="w-8 h-8 text-blue-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-white border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Sentiment</p>
                <p className="text-3xl font-bold text-slate-900">{((data?.averageSentiment || 0) * 100).toFixed(1)}%</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-white border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Engagement</p>
                <p className="text-3xl font-bold text-slate-900">{((data?.averageEngagement || 0) * 100).toFixed(1)}%</p>
              </div>
              <Users className="w-8 h-8 text-purple-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-white border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Inclusivity</p>
                <p className="text-3xl font-bold text-slate-900">{((data?.averageInclusivity || 0) * 100).toFixed(1)}%</p>
              </div>
              <Users className="w-8 h-8 text-orange-600 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Engagement Patterns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="p-6 bg-white border border-gray-200 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Engagement Patterns</h2>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-700">High Engagement</span>
                  <span className="text-sm font-bold text-blue-600">{data?.engagementPatterns.highEngagement}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${data?.engagementPatterns.highEngagement}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-700">Medium Engagement</span>
                  <span className="text-sm font-bold text-purple-600">{data?.engagementPatterns.mediumEngagement}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-purple-600 h-2 rounded-full" style={{ width: `${data?.engagementPatterns.mediumEngagement}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-700">Low Engagement</span>
                  <span className="text-sm font-bold text-orange-600">{data?.engagementPatterns.lowEngagement}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-orange-600 h-2 rounded-full" style={{ width: `${data?.engagementPatterns.lowEngagement}%` }} />
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-white border border-gray-200 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Inclusivity Metrics</h2>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-700">Voice Equity</span>
                  <span className="text-sm font-bold text-green-600">{data?.inclusivityMetrics.voiceEquity.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{ width: `${data?.inclusivityMetrics.voiceEquity}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-700">Interruption Rate</span>
                  <span className="text-sm font-bold text-red-600">{data?.inclusivityMetrics.interruptionRate.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-red-600 h-2 rounded-full" style={{ width: `${data?.inclusivityMetrics.interruptionRate}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-700">Speaker Diversity</span>
                  <span className="text-sm font-bold text-blue-600">{data?.inclusivityMetrics.speakerDiversity.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${data?.inclusivityMetrics.speakerDiversity}%` }} />
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6 bg-white border border-gray-200 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Sentiment Trend</h2>
            <div className="space-y-2">
              {data?.sentimentTrend.slice(-7).map((point: any, idx: number) => (
                <div key={idx} className="flex justify-between items-center">
                  <span className="text-xs text-gray-600">{point.date}</span>
                  <div className="flex-1 mx-3 bg-gray-200 rounded-full h-1">
                    <div className="bg-green-600 h-1 rounded-full" style={{ width: `${point.score * 100}%` }} />
                  </div>
                  <span className="text-xs font-bold text-gray-900">{(point.score * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 bg-white border border-gray-200 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Engagement Trend</h2>
            <div className="space-y-2">
              {data?.engagementTrend.slice(-7).map((point: any, idx: number) => (
                <div key={idx} className="flex justify-between items-center">
                  <span className="text-xs text-gray-600">{point.date}</span>
                  <div className="flex-1 mx-3 bg-gray-200 rounded-full h-1">
                    <div className="bg-purple-600 h-1 rounded-full" style={{ width: `${point.score * 100}%` }} />
                  </div>
                  <span className="text-xs font-bold text-gray-900">{(point.score * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 bg-white border border-gray-200 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Inclusivity Trend</h2>
            <div className="space-y-2">
              {data?.inclusivityTrend.slice(-7).map((point: any, idx: number) => (
                <div key={idx} className="flex justify-between items-center">
                  <span className="text-xs text-gray-600">{point.date}</span>
                  <div className="flex-1 mx-3 bg-gray-200 rounded-full h-1">
                    <div className="bg-orange-600 h-1 rounded-full" style={{ width: `${point.score * 100}%` }} />
                  </div>
                  <span className="text-xs font-bold text-gray-900">{(point.score * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
