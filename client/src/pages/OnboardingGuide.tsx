import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, CheckCircle2, Upload, BarChart3, FileText, HelpCircle } from "lucide-react";

export default function OnboardingGuide() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Welcome to ChorusCall.ai</h1>
          <p className="text-lg text-slate-600">
            Your guide to analyzing meeting recordings with AI-powered insights
          </p>
        </div>

        {/* Quick Start */}
        <Card className="mb-8 border-2 border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-blue-600" />
              Quick Start (3 Steps)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Upload a Recording</h3>
                <p className="text-slate-600">MP4, WAV, MP3, M4A, or OGG files up to 500MB</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">AI Processing</h3>
                <p className="text-slate-600">Wait for transcription, sentiment, engagement, and inclusivity analysis</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Review Results</h3>
                <p className="text-slate-600">View transcripts, sentiment trends, speaker engagement, and diversity metrics</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Guides */}
        <Tabs defaultValue="upload" className="mb-8">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="upload" className="flex items-center gap-2">
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">Upload</span>
            </TabsTrigger>
            <TabsTrigger value="analysis" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">Analysis</span>
            </TabsTrigger>
            <TabsTrigger value="features" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">Features</span>
            </TabsTrigger>
            <TabsTrigger value="faq" className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4" />
              <span className="hidden sm:inline">FAQ</span>
            </TabsTrigger>
          </TabsList>

          {/* Upload Tab */}
          <TabsContent value="upload" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Uploading Your Recording</CardTitle>
                <CardDescription>Step-by-step guide to upload and process your files</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <h4 className="font-semibold text-slate-900">Supported Formats</h4>
                  <ul className="list-disc list-inside space-y-1 text-slate-600">
                    <li>MP4 (video files)</li>
                    <li>WAV (uncompressed audio)</li>
                    <li>MP3 (compressed audio)</li>
                    <li>M4A (Apple audio)</li>
                    <li>OGG (open format audio)</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-slate-900">File Size Limits</h4>
                  <p className="text-slate-600">Maximum file size: <strong>500MB</strong></p>
                  <p className="text-sm text-slate-500">Larger files will be split into chunks automatically</p>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-slate-900">Upload Process</h4>
                  <ol className="list-decimal list-inside space-y-2 text-slate-600">
                    <li>Click "Choose File" button</li>
                    <li>Select your recording file</li>
                    <li>Watch the progress bar as it uploads</li>
                    <li>Processing begins automatically after upload completes</li>
                  </ol>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-yellow-800">
                    <strong>Tip:</strong> Processing time depends on file size. A 1-hour recording typically takes 2-5 minutes.
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analysis Tab */}
          <TabsContent value="analysis" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Understanding the Analysis</CardTitle>
                <CardDescription>What each AI service analyzes and how to interpret results</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">📝 Transcription</h4>
                  <p className="text-slate-600 mb-2">Complete word-for-word transcript of your recording</p>
                  <ul className="list-disc list-inside space-y-1 text-sm text-slate-600">
                    <li>Speaker identification and timestamps</li>
                    <li>Searchable text for quick navigation</li>
                    <li>Supports 6 languages automatically</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">😊 Sentiment Analysis</h4>
                  <p className="text-slate-600 mb-2">Emotional tone and mood of the conversation</p>
                  <ul className="list-disc list-inside space-y-1 text-sm text-slate-600">
                    <li><strong>Positive:</strong> Constructive, enthusiastic, collaborative tone</li>
                    <li><strong>Neutral:</strong> Factual, informative discussion</li>
                    <li><strong>Negative:</strong> Frustrated, critical, or tense tone</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">📊 Engagement Heatmap</h4>
                  <p className="text-slate-600 mb-2">Speaking patterns and participation levels</p>
                  <ul className="list-disc list-inside space-y-1 text-sm text-slate-600">
                    <li>Who spoke and for how long</li>
                    <li>Silence periods and engagement drops</li>
                    <li>Interruption patterns between speakers</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">🎯 Inclusivity Metrics</h4>
                  <p className="text-slate-600 mb-2">Diversity and fairness of participation</p>
                  <ul className="list-disc list-inside space-y-1 text-sm text-slate-600">
                    <li>Speaking time distribution among participants</li>
                    <li>Voice equity score (0-100)</li>
                    <li>Interruption rates by speaker</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Features Tab */}
          <TabsContent value="features" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Platform Features</CardTitle>
                <CardDescription>What you can do with your analysis results</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold text-slate-900 mb-2">📥 Sample Recordings</h4>
                    <p className="text-sm text-slate-600">Try three pre-loaded sample recordings to explore features without uploading</p>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold text-slate-900 mb-2">🔍 Search Transcripts</h4>
                    <p className="text-sm text-slate-600">Find specific words or phrases in the full transcript instantly</p>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold text-slate-900 mb-2">📈 View Trends</h4>
                    <p className="text-sm text-slate-600">See how sentiment and engagement change throughout the meeting</p>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold text-slate-900 mb-2">💾 Save Results</h4>
                    <p className="text-sm text-slate-600">All analysis results are automatically saved to your account</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* FAQ Tab */}
          <TabsContent value="faq" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Frequently Asked Questions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-slate-900 mb-1">How long does processing take?</h4>
                  <p className="text-slate-600 text-sm">Processing time varies by file size. A 1-hour recording typically takes 2-5 minutes. You'll see real-time progress updates.</p>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-900 mb-1">What languages are supported?</h4>
                  <p className="text-slate-600 text-sm">English, Spanish, French, German, Italian, and Portuguese. The system auto-detects the language.</p>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-900 mb-1">Can I re-analyze a recording?</h4>
                  <p className="text-slate-600 text-sm">Yes, you can re-run analysis on any saved recording to get fresh insights.</p>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-900 mb-1">Is my data private?</h4>
                  <p className="text-slate-600 text-sm">Yes, all recordings and analysis results are encrypted and stored securely. Only you can access your data.</p>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-900 mb-1">What if upload fails?</h4>
                  <p className="text-slate-600 text-sm">Check your internet connection and try again. For files larger than 500MB, please contact support.</p>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-900 mb-1">Can I download results?</h4>
                  <p className="text-slate-600 text-sm">Yes, you can export transcripts and reports as PDF or CSV files.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Support Section */}
        <Card className="bg-slate-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5" />
              Need Help?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600">
              For additional support, contact the operations team or visit our documentation.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
