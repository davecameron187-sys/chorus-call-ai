import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, Upload, FileAudio, LogOut, TrendingUp, Users, Zap, CheckCircle2, Clock, BarChart3, PieChart } from "lucide-react";
import { toast } from "sonner";
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { useState } from "react";

export default function OperatorDashboard() {
  const { user, isAuthenticated, loading, logout } = useAuth({ redirectOnUnauthenticated: true });
  const [uploading, setUploading] = useState(false);
  const [selectedRecordingId, setSelectedRecordingId] = useState<number | null>(null);

  // Fetch recordings for this operator
  const { data: recordings, isLoading: recordingsLoading, refetch } = trpc.recordings.list.useQuery();

  // Fetch selected recording details
  const { data: recordingDetails, isLoading: detailsLoading } = trpc.recordings.getById.useQuery(
    { id: selectedRecordingId! },
    { enabled: !!selectedRecordingId }
  );

  const uploadMutation = trpc.recordings.upload.useMutation({
    onSuccess: () => {
      toast.success("Recording uploaded! Processing started...");
      refetch();
      setUploading(false);
    },
    onError: (error) => {
      toast.error(`Upload failed: ${error.message}`);
      setUploading(false);
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 500 * 1024 * 1024) {
      toast.error("File size must be less than 500MB");
      return;
    }

    const validFormats = ["mp4", "wav", "mp3", "m4a", "ogg", "webm"];
    const fileExt = file.name.split(".").pop()?.toLowerCase();
    if (!fileExt || !validFormats.includes(fileExt)) {
      toast.error(`Invalid format. Supported: ${validFormats.join(", ")}`);
      return;
    }

    setUploading(true);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString("base64");

      await uploadMutation.mutateAsync({
        fileName: file.name,
        fileData: base64,
        fileFormat: fileExt,
      });
    } catch (error) {
      toast.error("Failed to process file");
      setUploading(false);
    }
  };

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
          <h1 className="text-2xl font-bold mb-4">Operator Dashboard</h1>
          <p className="text-gray-600 mb-6">You must be logged in to access the operator dashboard.</p>
          <Button onClick={() => window.location.href = "/"}className="w-full">
            Return to Home
          </Button>
        </Card>
      </div>
    );
  }

  // Calculate stats
  const totalRecordings = recordings?.length || 0;
  const completedRecordings = recordings?.filter(r => r.processingStatus === "completed").length || 0;
  const processingRecordings = recordings?.filter(r => r.processingStatus === "processing").length || 0;

  // Calculate average sentiment
  const avgSentimentScore = recordingDetails?.sentiment?.overallScore || 0;

  // Service status data
  const services = [
    { name: "Transcription", icon: FileAudio, color: "bg-blue-100", textColor: "text-blue-600", borderColor: "border-blue-300", status: recordingDetails?.transcription ? "complete" : "pending" },
    { name: "Sentiment Analysis", icon: TrendingUp, color: "bg-purple-100", textColor: "text-purple-600", borderColor: "border-purple-300", status: recordingDetails?.sentiment ? "complete" : "pending" },
    { name: "Engagement Heatmap", icon: Zap, color: "bg-orange-100", textColor: "text-orange-600", borderColor: "border-orange-300", status: recordingDetails?.engagement ? "complete" : "pending" },
    { name: "Inclusivity Metrics", icon: Users, color: "bg-green-100", textColor: "text-green-600", borderColor: "border-green-300", status: recordingDetails?.inclusivity ? "complete" : "pending" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Operator Dashboard</h1>
            <p className="text-slate-600 mt-1">Logged in as: <span className="font-semibold">{user?.name || user?.email}</span></p>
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
        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Recordings</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{totalRecordings}</p>
              </div>
              <FileAudio className="w-8 h-8 text-blue-500 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Completed</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{completedRecordings}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Processing</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{processingRecordings}</p>
              </div>
              <Clock className="w-8 h-8 text-orange-500 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Avg Sentiment</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{avgSentimentScore.toFixed(2)}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-500 opacity-20" />
            </div>
          </Card>
        </div>

        {/* AI Services Status */}
        {selectedRecordingId && (
          <div className="mb-8">
            <h2 className="text-xl font-bold text-slate-900 mb-4">AI Services Status</h2>
            <div className="grid grid-cols-4 gap-4">
              {services.map((service) => (
                <Card key={service.name} className={`p-4 border-2 ${service.borderColor} ${service.color}`}>
                  <div className="flex items-center gap-3">
                    <service.icon className={`w-6 h-6 ${service.textColor}`} />
                    <div>
                      <p className={`text-sm font-semibold ${service.textColor}`}>{service.name}</p>
                      <p className={`text-xs ${service.textColor} opacity-75`}>
                        {service.status === "complete" ? "✓ Complete" : "⏱ Processing"}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-8">
          {/* Upload Section */}
          <Card className="p-8 bg-white border-2 border-dashed border-slate-300">
            <div className="text-center">
              <Upload className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Upload Recording</h3>
              <p className="text-sm text-slate-600 mb-4">MP4, WAV, MP3, M4A, OGG, WEBM (Max 500MB)</p>
              <label className="inline-block">
                <input
                  type="file"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="hidden"
                  accept=".mp4,.wav,.mp3,.m4a,.ogg,.webm"
                />
                <Button
                  disabled={uploading}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={() => document.querySelector('input[type="file"]')?.click()}
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Choose File
                    </>
                  )}
                </Button>
              </label>
            </div>
          </Card>

          {/* Recording Details */}
          <Card className="p-8 bg-white">
            {selectedRecordingId && recordingDetails ? (
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Recording Details</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-slate-600">File Name</p>
                    <p className="font-medium text-slate-900">{recordingDetails.fileName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Status</p>
                    <p className="font-medium text-slate-900 capitalize">{recordingDetails.processingStatus}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Uploaded</p>
                    <p className="font-medium text-slate-900">{new Date(recordingDetails.uploadedAt).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <FileAudio className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-600">Select a recording to view details</p>
              </div>
            )}
          </Card>
        </div>

        {/* Recordings List */}
        <div className="mt-8">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Your Recordings</h2>
          {recordingsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            </div>
          ) : recordings && recordings.length > 0 ? (
            <div className="grid gap-3">
              {recordings.map((recording) => (
                <Card
                  key={recording.id}
                  onClick={() => setSelectedRecordingId(recording.id)}
                  className={`p-4 cursor-pointer transition-all ${
                    selectedRecordingId === recording.id
                      ? "bg-blue-50 border-blue-300 border-2"
                      : "bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileAudio className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="font-medium text-slate-900">{recording.fileName}</p>
                        <p className="text-sm text-slate-600">{new Date(recording.uploadedAt).toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-semibold capitalize ${
                        recording.processingStatus === "completed" ? "text-green-600" :
                        recording.processingStatus === "processing" ? "text-orange-600" :
                        "text-slate-600"
                      }`}>
                        {recording.processingStatus}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center bg-white">
              <p className="text-slate-600">No recordings yet. Upload one to get started!</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
