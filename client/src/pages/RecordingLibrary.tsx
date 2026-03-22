import { useState } from "react";
import { Home, Search, Play, Download, Trash2, RotateCcw, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function RecordingLibrary() {
  const [, navigate] = useLocation();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "name" | "sentiment" | "engagement">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [selectedRecording, setSelectedRecording] = useState<number | null>(null);

  const recordingsQuery = trpc.library.getRecordings.useQuery({
    search,
    sortBy,
    sortOrder,
    limit: 50,
  });

  const statsQuery = trpc.library.getStatistics.useQuery();
  const rerunMutation = trpc.library.rerunAnalysis.useMutation();
  const deleteMutation = trpc.library.deleteRecording.useMutation();
  const exportMutation = trpc.library.exportRecording.useMutation();

  const handleRerun = async (recordingId: number) => {
    try {
      await rerunMutation.mutateAsync({ recordingId });
      alert("Analysis re-queued successfully!");
    } catch (error) {
      alert("Failed to re-run analysis");
    }
  };

  const handleDelete = async (recordingId: number) => {
    if (confirm("Are you sure you want to delete this recording?")) {
      try {
        await deleteMutation.mutateAsync({ recordingId });
        recordingsQuery.refetch();
      } catch (error) {
        alert("Failed to delete recording");
      }
    }
  };

  const handleExport = async (recordingId: number) => {
    try {
      const result = await exportMutation.mutateAsync({ recordingId, format: "zip" });
      alert("Export ready: " + result.filename);
    } catch (error) {
      alert("Failed to export recording");
    }
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  const formatFileSize = (bytes: number) => {
    const mb = (bytes / 1000000).toFixed(1);
    return `${mb} MB`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Recording Library</h1>
            <p className="text-cyan-200 mt-2">Search, compare, and re-analyze your recordings</p>
          </div>
          <Button variant="outline" onClick={() => navigate("/dashboard")} className="text-white border-white hover:bg-white hover:text-slate-900">
            <Home className="w-4 h-4 mr-2" />
            Dashboard
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-4 bg-white border border-gray-200 shadow-sm">
            <p className="text-sm text-gray-600">Total Recordings</p>
            <p className="text-2xl font-bold text-slate-900">{statsQuery.data?.totalRecordings || 0}</p>
          </Card>
          <Card className="p-4 bg-white border border-gray-200 shadow-sm">
            <p className="text-sm text-gray-600">Avg Sentiment</p>
            <p className="text-2xl font-bold text-slate-900">{((statsQuery.data?.averageSentiment || 0) * 100).toFixed(0)}%</p>
          </Card>
          <Card className="p-4 bg-white border border-gray-200 shadow-sm">
            <p className="text-sm text-gray-600">Avg Engagement</p>
            <p className="text-2xl font-bold text-slate-900">{((statsQuery.data?.averageEngagement || 0) * 100).toFixed(0)}%</p>
          </Card>
          <Card className="p-4 bg-white border border-gray-200 shadow-sm">
            <p className="text-sm text-gray-600">Storage Used</p>
            <p className="text-2xl font-bold text-slate-900">{formatFileSize(statsQuery.data?.storageUsed || 0)}</p>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="p-6 bg-white border border-gray-200 shadow-sm mb-6">
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search recordings by name..."
                  className="pl-10"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="date">Sort by Date</option>
                <option value="name">Sort by Name</option>
                <option value="sentiment">Sort by Sentiment</option>
                <option value="engagement">Sort by Engagement</option>
              </select>

              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="desc">Newest First</option>
                <option value="asc">Oldest First</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Recording List */}
        <div className="space-y-3">
          {recordingsQuery.data?.recordings.map((recording: any) => (
            <Card
              key={recording.id}
              className="p-4 bg-white border border-gray-200 shadow-sm hover:shadow-md transition cursor-pointer"
              onClick={() => setSelectedRecording(recording.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900">{recording.name}</h3>
                  <div className="flex gap-4 mt-2 text-sm text-gray-600">
                    <span>{new Date(recording.uploadedAt).toLocaleDateString()}</span>
                    <span>{formatDuration(recording.duration)}</span>
                    <span>{formatFileSize(recording.fileSize)}</span>
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">{recording.status}</span>
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  <div className="text-right">
                    <div className="text-sm font-bold text-blue-600">{(recording.sentiment * 100).toFixed(0)}%</div>
                    <div className="text-xs text-gray-600">Sentiment</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-purple-600">{(recording.engagement * 100).toFixed(0)}%</div>
                    <div className="text-xs text-gray-600">Engagement</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-orange-600">{(recording.inclusivity * 100).toFixed(0)}%</div>
                    <div className="text-xs text-gray-600">Inclusivity</div>
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRerun(recording.id);
                    }}
                    className="flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Re-run
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleExport(recording.id);
                    }}
                    className="flex items-center gap-1"
                  >
                    <Download className="w-3 h-3" />
                    Export
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(recording.id);
                    }}
                    className="flex items-center gap-1 text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {recordingsQuery.data?.recordings.length === 0 && (
          <Card className="p-12 bg-white border border-gray-200 shadow-sm text-center">
            <p className="text-gray-600">No recordings found. Upload your first recording to get started!</p>
          </Card>
        )}
      </div>
    </div>
  );
}
