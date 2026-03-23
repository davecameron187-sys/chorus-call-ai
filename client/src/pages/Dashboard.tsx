import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, Upload, FileAudio, Home, TrendingUp, Users, Zap, CheckCircle2, Clock, BarChart3, PieChart } from "lucide-react";
import { toast } from "sonner";
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { useState, useRef } from "react";
import React from "react";

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [uploading, setUploading] = useState(false);
  const [selectedRecordingId, setSelectedRecordingId] = useState<number | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Prevent browser default drag behavior globally
  React.useEffect(() => {
    const preventDefaults = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const events = ['dragenter', 'dragover', 'dragleave', 'drop'];
    events.forEach(eventName => {
      document.addEventListener(eventName, preventDefaults, false);
    });

    return () => {
      events.forEach(eventName => {
        document.removeEventListener(eventName, preventDefaults, false);
      });
    };
  }, []);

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

  const validateFile = (file: File): boolean => {
    if (file.size > 500 * 1024 * 1024) {
      toast.error("File size must be less than 500MB");
      return false;
    }

    const validFormats = ["mp4", "wav", "mp3", "m4a", "ogg", "webm"];
    const fileExt = file.name.split(".").pop()?.toLowerCase();
    if (!fileExt || !validFormats.includes(fileExt)) {
      toast.error(`Invalid format. Supported: ${validFormats.join(", ")}`);
      return false;
    }

    return true;
  };

  const handleFileUpload = async (file: File) => {
    if (!validateFile(file)) return;

    setUploading(true);

    try {
      // Read file as base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const base64 = (e.target?.result as string).split(",")[1];
          const fileExt = file.name.split(".").pop()?.toLowerCase() || "mp3";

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
      reader.readAsDataURL(file);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to process file";
      toast.error(message);
      setUploading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFileUpload(files[0]);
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
            {/* Drag and Drop Upload */}
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`p-6 border-2 border-dashed rounded-lg transition-colors cursor-pointer ${
                dragActive
                  ? "border-cyan-600 bg-cyan-100"
                  : "border-cyan-300 bg-cyan-50 hover:border-cyan-400"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleInputChange}
                disabled={uploading}
                className="hidden"
                accept=".mp4,.wav,.mp3,.m4a,.ogg,.webm"
              />
              <div className="text-center">
                <Upload className="w-12 h-12 text-cyan-600 mx-auto mb-4" />
                <h3 className="font-semibold text-slate-900 mb-2">Upload Recording</h3>
                <p className="text-xs text-slate-600 mb-4">
                  Drag and drop your file here or click to browse
                </p>
                <p className="text-xs text-slate-500 mb-4">MP4, WAV, MP3 (Max 500MB)</p>
                <Button
                  onClick={() => fileInputRef.current?.click()}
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
              </div>
            </div>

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
                <Card className="p-6 bg-white">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">Recording Details</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-slate-600">File Name:</span>
                      <span className="font-medium text-slate-900">{recordingDetails.fileName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Status:</span>
                      <span className={`font-medium ${recordingDetails.processingStatus === "completed" ? "text-green-600" : "text-orange-600"}`}>
                        {recordingDetails.processingStatus}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Duration:</span>
                      <span className="font-medium text-slate-900">{recordingDetails.duration || "N/A"}</span>
                    </div>
                  </div>
                </Card>

                {recordingDetails.transcription && (
                  <Card className="p-6 bg-white">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">Transcription</h3>
                    <p className="text-slate-700 leading-relaxed">{recordingDetails.transcription}</p>
                  </Card>
                )}

                {recordingDetails.sentiment && (
                  <Card className="p-6 bg-white">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">Sentiment Analysis</h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-600">Overall Score:</span>
                        <span className="text-2xl font-bold text-purple-600">{recordingDetails.sentiment.overallScore.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Positive:</span>
                        <span className="font-medium text-green-600">{recordingDetails.sentiment.positive || 0}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Neutral:</span>
                        <span className="font-medium text-slate-600">{recordingDetails.sentiment.neutral || 0}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Negative:</span>
                        <span className="font-medium text-red-600">{recordingDetails.sentiment.negative || 0}%</span>
                      </div>
                    </div>
                  </Card>
                )}
              </div>
            ) : (
              <Card className="p-12 bg-white text-center">
                <FileAudio className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">Select a recording to view analysis results</p>
              </Card>
            )}
          </div>
        </div>

        {/* Your Recordings */}
        <div className="mt-12">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Your Recordings</h3>
          <div className="grid grid-cols-1 gap-4">
            {recordingsLoading ? (
              <Card className="p-8 text-center bg-white">
                <Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" />
              </Card>
            ) : recordings && recordings.length > 0 ? (
              recordings.map((recording) => (
                <Card
                  key={recording.id}
                  onClick={() => setSelectedRecordingId(recording.id)}
                  className={`p-4 cursor-pointer transition-colors ${
                    selectedRecordingId === recording.id
                      ? "bg-cyan-50 border-cyan-300 border-2"
                      : "bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <FileAudio className="w-6 h-6 text-slate-400" />
                      <div>
                        <p className="font-medium text-slate-900">{recording.fileName}</p>
                        <p className="text-xs text-slate-600">
                          {new Date(recording.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-medium ${recording.processingStatus === "completed" ? "text-green-600" : "text-orange-600"}`}>
                        {recording.processingStatus}
                      </p>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <Card className="p-8 text-center bg-white">
                <FileAudio className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">No recordings yet. Upload one to get started!</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
