import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, Upload, FileAudio, Home, TrendingUp, Users, Zap, CheckCircle2, Clock, BarChart3, PieChart } from "lucide-react";
import { toast } from "sonner";
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { useState } from "react";

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [uploading, setUploading] = useState(false);
  const [selectedRecordingId, setSelectedRecordingId] = useState<number | null>(null);

  // Fetch recordings
  const { data: recordings, isLoading: recordingsLoading, refetch } = trpc.recordings.list.useQuery();

  // Fetch sample recordings
  const { data: samples } = trpc.samples.list.useQuery();

  // Fetch selected recording details
  const { data: recordingDetails, isLoading: detailsLoading } = trpc.recordings.getById.useQuery(
    { id: selectedRecordingId! },
    { enabled: !!selectedRecordingId }
  );

  const loadSampleMutation = trpc.samples.load.useMutation({
    onSuccess: () => {
      toast.success("Sample recording loaded! Processing started...");
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to load sample: ${error.message}`);
    },
  });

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

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
        <Card className="p-8 max-w-md">
          <h2 className="text-2xl font-bold mb-4">Login Required</h2>
          <p className="text-gray-600 mb-6">Please log in to access ChorusCall.ai.</p>
          <Button className="w-full">Log In</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <Home className="w-5 h-5" />
              <span className="text-sm font-medium">Home</span>
            </button>
            <span className="text-gray-300">/</span>
            <span className="text-sm font-semibold text-slate-900">Dashboard</span>
          </div>
          <div className="text-sm text-gray-600">
            Welcome, <span className="font-semibold">{user?.name || "Operator"}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 font-medium">Total Recordings</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{totalRecordings}</p>
              </div>
              <FileAudio className="w-8 h-8 text-blue-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 font-medium">Completed</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{completedRecordings}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-orange-50 to-yellow-50 border border-orange-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 font-medium">Processing</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{processingRecordings}</p>
              </div>
              <Clock className="w-8 h-8 text-orange-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 font-medium">Avg Sentiment</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{avgSentimentScore.toFixed(2)}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-600 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Service Status Cards */}
        {selectedRecordingId && (
          <div className="mb-8">
            <h3 className="text-lg font-bold text-slate-900 mb-4">AI Services Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {services.map((service) => {
                const Icon = service.icon;
                return (
                  <Card key={service.name} className={`p-4 border-2 ${service.borderColor} ${service.color}`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{service.name}</p>
                        <p className={`text-xs font-medium mt-2 ${service.textColor}`}>
                          {service.status === "complete" ? "✓ Complete" : "⏳ Processing"}
                        </p>
                      </div>
                      <Icon className={`w-6 h-6 ${service.textColor} opacity-40`} />
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Upload & List */}
          <div className="lg:col-span-1 space-y-6">
            {/* Upload Card */}
            <Card className="p-6 border-2 border-dashed border-cyan-400 bg-gradient-to-br from-cyan-50 to-blue-50 shadow-lg">
              <div className="text-center">
                <Upload className="w-10 h-10 text-cyan-600 mx-auto mb-3" />
                <h3 className="font-semibold text-slate-900 mb-1">Upload Recording</h3>
                <p className="text-xs text-gray-600 mb-4">MP4, WAV, MP3, M4A (Max 500MB)</p>

                <label className="block">
                  <input
                    type="file"
                    accept="audio/*,video/*"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                  <Button
                    disabled={uploading}
                    className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white text-sm font-semibold shadow-md"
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

            {/* Sample Recordings */}
            {samples && samples.length > 0 && (
              <div>
                <h3 className="font-semibold text-slate-900 mb-3 text-sm">Try Samples</h3>
                <div className="space-y-2">
                  {samples.map((sample, idx) => (
                    <Button
                      key={idx}
                      variant="outline"
                      className="w-full justify-start text-left text-xs h-auto py-2 px-3 hover:bg-blue-50"
                      onClick={() => loadSampleMutation.mutate({ sampleIndex: idx })}
                      disabled={loadSampleMutation.isPending}
                    >
                      <div className="flex-1">
                        <p className="font-medium text-slate-900">{sample.name}</p>
                        <p className="text-gray-600 text-xs mt-1">{sample.description}</p>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Recordings List */}
            <div>
              <h3 className="font-semibold text-slate-900 mb-3">Your Recordings</h3>
              {recordingsLoading ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="w-5 h-5 animate-spin text-cyan-600" />
                </div>
              ) : recordings && recordings.length > 0 ? (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {recordings.map((recording) => (
                    <button
                      key={recording.id}
                      onClick={() => setSelectedRecordingId(recording.id)}
                      className={`w-full p-3 rounded-lg text-left transition-all text-sm font-medium ${
                        selectedRecordingId === recording.id
                          ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg scale-105"
                          : "bg-white text-slate-900 hover:bg-gray-50 border border-gray-200 hover:border-cyan-300"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <FileAudio className="w-4 h-4 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="truncate text-xs">{recording.fileName}</p>
                          <p className={`text-xs mt-1 ${selectedRecordingId === recording.id ? "opacity-90" : "opacity-75"}`}>
                            {recording.processingStatus === "completed"
                              ? "✓ Complete"
                              : recording.processingStatus === "processing"
                              ? "⏳ Processing"
                              : "⏱ Pending"}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 text-sm text-center py-6">No recordings yet</p>
              )}
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-2">
            {selectedRecordingId && detailsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-cyan-600" />
              </div>
            ) : recordingDetails ? (
              <div className="space-y-4">
                {/* Transcription */}
                {recordingDetails.transcription && (
                  <Card className="p-4 border-2 border-blue-300 bg-gradient-to-br from-blue-50 to-cyan-50 shadow-md">
                    <div className="flex items-center gap-2 mb-3">
                      <FileAudio className="w-5 h-5 text-blue-600" />
                      <h4 className="font-bold text-sm text-slate-900">Transcription</h4>
                    </div>
                    <div className="bg-white p-3 rounded-lg text-sm text-gray-700 max-h-32 overflow-y-auto border border-blue-100">
                      {recordingDetails.transcription.fullText}
                    </div>
                    <p className="text-xs text-gray-600 mt-2">Language: {recordingDetails.transcription.language}</p>
                  </Card>
                )}

                {/* Sentiment Analysis */}
                {recordingDetails.sentiment && (
                  <Card className="p-4 border-2 border-purple-300 bg-gradient-to-br from-purple-50 to-pink-50 shadow-md">
                    <div className="flex items-center gap-2 mb-3">
                      <TrendingUp className="w-5 h-5 text-purple-600" />
                      <h4 className="font-bold text-sm text-slate-900">Sentiment Analysis</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white p-3 rounded-lg border border-purple-100">
                        <p className="text-xs text-gray-600">Overall Sentiment</p>
                        <p className="font-bold text-slate-900 capitalize mt-1">
                          {recordingDetails.sentiment.overallSentiment}
                        </p>
                        <p className="text-xs text-gray-600 mt-1">
                          Score: {recordingDetails.sentiment.overallScore}
                        </p>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-purple-100">
                        <p className="text-xs text-gray-600">Emotional Intensity</p>
                        <p className="font-bold text-slate-900 mt-1">
                          {(recordingDetails.sentiment.emotionalIntensity * 100).toFixed(0)}%
                        </p>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Engagement Heatmap */}
                {recordingDetails.engagement && (
                  <Card className="p-4 border-2 border-orange-300 bg-gradient-to-br from-orange-50 to-amber-50 shadow-md">
                    <div className="flex items-center gap-2 mb-3">
                      <Zap className="w-5 h-5 text-orange-600" />
                      <h4 className="font-bold text-sm text-slate-900">Engagement Heatmap</h4>
                    </div>
                    <div className="space-y-3">
                      <div className="bg-white p-3 rounded-lg border border-orange-100">
                        <p className="text-xs text-gray-600 mb-2">Engagement Score</p>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div
                            className="bg-gradient-to-r from-orange-500 to-red-500 h-3 rounded-full transition-all"
                            style={{ width: `${recordingDetails.engagement.engagementScore * 100}%` }}
                          />
                        </div>
                        <p className="text-xs text-gray-600 mt-2 font-semibold">
                          {(recordingDetails.engagement.engagementScore * 100).toFixed(0)}%
                        </p>
                      </div>
                      {recordingDetails.engagement.speakers && (
                        <div className="bg-white p-3 rounded-lg border border-orange-100">
                          <p className="text-xs text-gray-600 mb-2 font-semibold">Speaker Distribution</p>
                          {(recordingDetails.engagement.speakers as any).map((speaker: any, idx: number) => (
                            <div key={idx} className="flex items-center justify-between text-xs mb-2">
                              <span className="text-gray-700">{speaker.name}</span>
                              <div className="flex items-center gap-2">
                                <div className="w-16 bg-gray-200 rounded-full h-2">
                                  <div
                                    className="bg-orange-500 h-2 rounded-full"
                                    style={{ width: `${speaker.speakingPercentage}%` }}
                                  />
                                </div>
                                <span className="font-semibold text-slate-900 w-8 text-right">{speaker.speakingPercentage}%</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </Card>
                )}

                {/* Inclusivity Metrics */}
                {recordingDetails.inclusivity && (
                  <Card className="p-4 border-2 border-green-300 bg-gradient-to-br from-green-50 to-emerald-50 shadow-md">
                    <div className="flex items-center gap-2 mb-3">
                      <Users className="w-5 h-5 text-green-600" />
                      <h4 className="font-bold text-sm text-slate-900">Inclusivity Metrics</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div className="bg-white p-3 rounded-lg border border-green-100">
                        <p className="text-xs text-gray-600">Voice Equity Score</p>
                        <p className="font-bold text-slate-900 mt-1">
                          {(recordingDetails.inclusivity.voiceEquityScore * 100).toFixed(0)}%
                        </p>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-green-100">
                        <p className="text-xs text-gray-600">Inclusivity Score</p>
                        <p className="font-bold text-slate-900 mt-1">
                          {(recordingDetails.inclusivity.inclusivityScore * 100).toFixed(0)}%
                        </p>
                      </div>
                    </div>
                    {recordingDetails.inclusivity.recommendations && (
                      <div className="bg-white p-3 rounded-lg border border-green-100">
                        <p className="text-xs text-gray-600 mb-2 font-semibold">Recommendations</p>
                        <ul className="text-xs text-gray-700 space-y-1">
                          {(recordingDetails.inclusivity.recommendations as any).slice(0, 3).map((rec: string, idx: number) => (
                            <li key={idx} className="flex gap-2">
                              <span className="text-green-600">•</span>
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </Card>
                )}
              </div>
            ) : (
              <Card className="p-12 text-center border-2 border-dashed border-gray-300 bg-white">
                <FileAudio className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 text-sm font-medium">Select a recording to view analysis</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
