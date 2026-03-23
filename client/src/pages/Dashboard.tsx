import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Loader2, Upload, FileAudio, Home, TrendingUp, Users, Zap, CheckCircle2, Clock, BarChart3, PieChart } from "lucide-react";
import { toast } from "sonner";
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";

const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-lg ${className}`}>{children}</div>
);

export default function Dashboard() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const [uploading, setUploading] = useState(false);
  const [selectedRecordingId, setSelectedRecordingId] = useState<number | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, loading]);

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-cyan-600" />
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  // Prevent browser default drag behavior globally
  useEffect(() => {
    const preventDefaults = (e: Event) => {
      e.preventDefault();
      (e as DragEvent).stopPropagation();
    };

    document.addEventListener('dragenter', preventDefaults as EventListener);
    document.addEventListener('dragover', preventDefaults as EventListener);
    document.addEventListener('dragleave', preventDefaults as EventListener);
    document.addEventListener('drop', preventDefaults as EventListener);

    return () => {
      document.removeEventListener('dragenter', preventDefaults as EventListener);
      document.removeEventListener('dragover', preventDefaults as EventListener);
      document.removeEventListener('dragleave', preventDefaults as EventListener);
      document.removeEventListener('drop', preventDefaults as EventListener);
    };
  }, []);

  // Fetch recordings
  const { data: recordings } = trpc.recordings.list.useQuery();
  const { data: recordingDetails } = trpc.recordings.getById.useQuery(
    { id: selectedRecordingId || 0 },
    { enabled: !!selectedRecordingId }
  );
  const uploadMutation = trpc.recordings.upload.useMutation();

  // Handle file upload with proper error handling
  const handleFileUpload = async (file: File) => {
    if (!file) return;

    // Validate file size (500MB max)
    const maxSize = 500 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error(`File too large. Maximum size is 500MB. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB`);
      return;
    }

    // Validate file type
    const validTypes = ["audio/mpeg", "audio/wav", "audio/mp4", "audio/m4a", "audio/ogg", "audio/webm", "video/mp4"];
    if (!validTypes.includes(file.type)) {
      toast.error(`Invalid file type: ${file.type}. Supported: MP3, WAV, MP4, M4A, OGG, WebM`);
      return;
    }

    setUploading(true);

    try {
      // Read file as base64
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const result = event.target?.result as string;
          const base64 = result.split(",")[1];
          const fileExt = file.name.split(".").pop()?.toLowerCase() || "mp3";

          if (!base64) {
            throw new Error("Failed to read file");
          }

          // Upload
          const response = await uploadMutation.mutateAsync({
            fileName: file.name,
            fileData: base64,
            fileFormat: fileExt,
          });

          toast.success(`File uploaded successfully! Processing started.`);
          setSelectedRecordingId(response.id);
        } catch (error) {
          console.error("Upload error:", error);
          const message = error instanceof Error ? error.message : "Failed to upload file";
          toast.error(message);
        } finally {
          setUploading(false);
        }
      };

      reader.onerror = () => {
        toast.error("Failed to read file");
        setUploading(false);
      };

      reader.readAsDataURL(file);
    } catch (error) {
      console.error("File processing error:", error);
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

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.effectAllowed = 'copy';
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set dragActive to false if leaving the drop zone entirely
    if (e.currentTarget === dropZoneRef.current) {
      setDragActive(false);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  // Calculate stats
  const totalRecordings = recordings?.length || 0;
  const completedRecordings = recordings?.filter((r: any) => r.processingStatus === "completed").length || 0;
  const processingRecordings = recordings?.filter((r: any) => r.processingStatus === "processing").length || 0;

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
                <Card key={service.name} className={`p-4 ${service.color} border-l-4 ${service.borderColor}`}>
                  <div className="flex items-center gap-3">
                    <service.icon className={`w-6 h-6 ${service.textColor}`} />
                    <div>
                      <p className="text-sm font-medium text-slate-900">{service.name}</p>
                      <p className={`text-xs ${service.textColor}`}>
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
              ref={dropZoneRef}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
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
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Try Samples</h3>
              <div className="space-y-2">
                <Button
                  onClick={() => {
                    setSelectedRecordingId(1);
                    toast.info("Sample recording loaded");
                  }}
                  variant="outline"
                  className="w-full justify-start text-left h-auto p-3 border-yellow-300 hover:bg-yellow-50"
                >
                  <div>
                    <p className="font-medium text-slate-900">Positive Meeting</p>
                    <p className="text-xs text-slate-600">Well-balanced discussion with good engagement from all participants</p>
                  </div>
                </Button>
                <Button
                  onClick={() => {
                    setSelectedRecordingId(2);
                    toast.info("Sample recording loaded");
                  }}
                  variant="outline"
                  className="w-full justify-start text-left h-auto p-3 border-yellow-300 hover:bg-yellow-50"
                >
                  <div>
                    <p className="font-medium text-slate-900">Negative Meeting</p>
                    <p className="text-xs text-slate-600">Low engagement with one dominant speaker and minimal participation</p>
                  </div>
                </Button>
                <Button
                  onClick={() => {
                    setSelectedRecordingId(3);
                    toast.info("Sample recording loaded");
                  }}
                  variant="outline"
                  className="w-full justify-start text-left h-auto p-3 border-yellow-300 hover:bg-yellow-50"
                >
                  <div>
                    <p className="font-medium text-slate-900">Balanced Discussion</p>
                    <p className="text-xs text-slate-600">Multiple speakers with balanced participation and positive sentiment</p>
                  </div>
                </Button>
              </div>
            </div>
          </div>

          {/* Results Section */}
          <div className="lg:col-span-2">
            {selectedRecordingId ? (
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Analysis Results</h3>
                <div className="space-y-4">
                  {recordingDetails?.transcription && (
                    <Card className="p-4 bg-white border border-slate-200">
                      <h4 className="font-medium text-slate-900 mb-2">Transcription</h4>
                      <p className="text-sm text-slate-600">{recordingDetails.transcription.fullText}</p>
                    </Card>
                  )}
                  {recordingDetails?.sentiment && (
                    <Card className="p-4 bg-white border border-slate-200">
                      <h4 className="font-medium text-slate-900 mb-2">Sentiment Analysis</h4>
                      <p className="text-sm text-slate-600">Overall Sentiment: {recordingDetails.sentiment.overallSentiment}</p>
                      <p className="text-sm text-slate-600">Score: {recordingDetails.sentiment.overallScore.toFixed(2)}</p>
                    </Card>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 bg-white rounded-lg border border-dashed border-slate-300">
                <p className="text-slate-500">Select a recording to view analysis results</p>
              </div>
            )}
          </div>
        </div>

        {/* Your Recordings */}
        <div className="mt-12">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Your Recordings</h3>
          {recordings && recordings.length > 0 ? (
            <div className="space-y-2">
              {recordings.map((recording) => (
                <div
                  key={recording.id}
                  onClick={() => setSelectedRecordingId(recording.id)}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                    selectedRecordingId === recording.id
                      ? "border-cyan-600 bg-cyan-50"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">{recording.fileName}</p>
                      <p className="text-xs text-slate-600">
                        {new Date(recording.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`text-xs font-medium px-2 py-1 rounded ${
                      recording.processingStatus === "completed"
                        ? "bg-green-100 text-green-700"
                        : recording.processingStatus === "processing"
                        ? "bg-orange-100 text-orange-700"
                        : "bg-slate-100 text-slate-700"
                    }`}>
                      {recording.processingStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center bg-white rounded-lg border border-dashed border-slate-300">
              <p className="text-slate-500">No recordings yet. Upload one to get started!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
