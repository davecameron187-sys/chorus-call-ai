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
      // Convert file to base64 in chunks to avoid memory issues
      const arrayBuffer = await file.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString("base64");

      await uploadMutation.mutateAsync({
        fileName: file.name,
        fileData: base64,
        fileFormat: fileExt,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to process file";
      toast.error(message);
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

  // Public access - no authentication required
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Home className="w-6 h-6 text-cyan-600" />
              <span className="text-sm text-slate-600">
                <button onClick={() => navigate("/")} className="hover:text-slate-900">Home</button>
                {" / "}
                <span className="font-semibold text-slate-900">Dashboard</span>
              </span>
            </div>
            <span className="text-sm font-medium text-slate-700">Welcome, Operator</span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Total Recordings</p>
                <p className="text-3xl font-bold text-slate-900">{totalRecordings}</p>
              </div>
              <FileAudio className="w-8 h-8 text-slate-300" />
            </div>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Completed</p>
                <p className="text-3xl font-bold text-green-600">{completedRecordings}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-300" />
            </div>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Processing</p>
                <p className="text-3xl font-bold text-orange-600">{processingRecordings}</p>
              </div>
              <Clock className="w-8 h-8 text-orange-300" />
            </div>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Avg Sentiment</p>
                <p className="text-3xl font-bold text-purple-600">{avgSentimentScore.toFixed(2)}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-300" />
            </div>
          </Card>
        </div>

        {/* AI Services Status */}
        {selectedRecordingId && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">AI Services Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {services.map((service) => (
                <Card key={service.name} className={`p-4 border-2 ${service.borderColor}`}>
                  <div className="flex items-center gap-3">
                    <service.icon className={`w-6 h-6 ${service.textColor}`} />
                    <div>
                      <p className="font-medium text-slate-900">{service.name}</p>
                      <p className={`text-sm ${service.status === "complete" ? "text-green-600" : "text-orange-600"}`}>
                        {service.status === "complete" ? "✓ Complete" : "⏳ Processing"}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Section */}
          <div className="lg:col-span-1">
            <Card className="p-6 border-2 border-dashed border-cyan-300 bg-cyan-50">
              <div className="text-center">
                <Upload className="w-12 h-12 text-cyan-600 mx-auto mb-4" />
                <h3 className="font-semibold text-slate-900 mb-2">Upload Recording</h3>
                <p className="text-xs text-slate-600 mb-4">MP4, WAV, MP3 (Max 500MB)</p>
                <label className="block">
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="hidden"
                    accept=".mp4,.wav,.mp3,.m4a,.ogg,.webm"
                  />
                  <Button
                    disabled={uploading}
                    className="w-full bg-cyan-600 hover:bg-cyan-700 text-white"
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
            <div className="mt-8">
              <h3 className="font-semibold text-slate-900 mb-4">Try Samples</h3>
              <div className="space-y-2">
                {samples?.map((sample, index) => (
                  <Button
                    key={index}
                    onClick={() => loadSampleMutation.mutate({ sampleIndex: index })}
                    disabled={loadSampleMutation.isPending}
                    variant="outline"
                    className="w-full justify-start text-left h-auto p-3"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-slate-900">{sample.name}</p>
                      <p className="text-xs text-slate-600">{sample.description}</p>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Analysis Results */}
          <div className="lg:col-span-2">
            {selectedRecordingId && recordingDetails ? (
              <div className="space-y-6">
                {/* Transcription */}
                {recordingDetails.transcription && (
                  <Card className="p-6">
                    <h4 className="font-semibold text-slate-900 mb-3">Transcription</h4>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {recordingDetails.transcription.fullText?.substring(0, 300)}...
                    </p>
                  </Card>
                )}

                {/* Sentiment Analysis */}
                {recordingDetails.sentiment && (
                  <Card className="p-6">
                    <h4 className="font-semibold text-slate-900 mb-3">Sentiment Analysis</h4>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-600">Overall Sentiment</p>
                        <p className="text-2xl font-bold text-purple-600">
                          {recordingDetails.sentiment.overallSentiment}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-slate-600">Score</p>
                        <p className="text-2xl font-bold text-purple-600">
                          {recordingDetails.sentiment.overallScore?.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Engagement Heatmap */}
                {recordingDetails.engagement && (
                  <Card className="p-6">
                    <h4 className="font-semibold text-slate-900 mb-3">Engagement Heatmap</h4>
                    <p className="text-sm text-slate-600 mb-4">
                      Engagement Score: <span className="font-bold text-orange-600">{recordingDetails.engagement.engagementScore?.toFixed(2)}</span>
                    </p>
                    <div className="space-y-2">
                      {recordingDetails.engagement.speakers?.map((speaker: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between text-sm">
                          <span className="text-slate-700">{speaker.name || `Speaker ${idx + 1}`}</span>
                          <div className="w-32 bg-slate-200 rounded-full h-2">
                            <div
                              className="bg-orange-500 h-2 rounded-full"
                              style={{ width: `${Math.min((speaker.speakingTime || 0) * 10, 100)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}

                {/* Inclusivity Metrics */}
                {recordingDetails.inclusivity && (
                  <Card className="p-6">
                    <h4 className="font-semibold text-slate-900 mb-3">Inclusivity Metrics</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-slate-600">Voice Equity Score</p>
                        <p className="text-2xl font-bold text-green-600">
                          {recordingDetails.inclusivity.voiceEquityScore?.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600">Total Speakers</p>
                        <p className="text-2xl font-bold text-green-600">
                          {recordingDetails.inclusivity.totalSpeakers}
                        </p>
                      </div>
                    </div>
                  </Card>
                )}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <FileAudio className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">Select a recording to view analysis</p>
              </Card>
            )}
          </div>
        </div>

        {/* Your Recordings */}
        <div className="mt-12">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Your Recordings</h3>
          {recordingsLoading ? (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-cyan-600 mx-auto" />
            </div>
          ) : recordings && recordings.length > 0 ? (
            <div className="space-y-2">
              {recordings.map((recording) => (
                <Button
                  key={recording.id}
                  onClick={() => setSelectedRecordingId(recording.id)}
                  variant={selectedRecordingId === recording.id ? "default" : "outline"}
                  className="w-full justify-start text-left h-auto p-4"
                >
                  <div className="flex-1">
                    <p className="font-medium text-slate-900">{recording.fileName}</p>
                    <p className="text-xs text-slate-600">
                      {recording.processingStatus === "completed" && "✓ Completed"}
                      {recording.processingStatus === "processing" && "⏳ Processing"}
                      {recording.processingStatus === "pending" && "⏱ Pending"}
                      {" • "}
                      {new Date(recording.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                </Button>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center">
              <p className="text-slate-600">No recordings yet</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
