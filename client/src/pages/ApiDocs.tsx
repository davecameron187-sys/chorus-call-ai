import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Home, Copy, Check } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";

export default function ApiDocs() {
  const [, navigate] = useLocation();
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null);

  const copyToClipboard = (text: string, endpoint: string) => {
    navigator.clipboard.writeText(text);
    setCopiedEndpoint(endpoint);
    setTimeout(() => setCopiedEndpoint(null), 2000);
  };

  const endpoints = [
    {
      method: "POST",
      path: "/api/trpc/recordings.upload",
      description: "Upload a single recording for processing",
      auth: true,
      example: `{
  "file": "base64_encoded_audio",
  "fileName": "meeting.mp3"
}`,
    },
    {
      method: "GET",
      path: "/api/trpc/recordings.list",
      description: "Get all user's recordings",
      auth: true,
      example: "No parameters required",
    },
    {
      method: "GET",
      path: "/api/trpc/recordings.getById",
      description: "Get recording with all analysis results",
      auth: true,
      example: `{
  "recordingId": 1
}`,
    },
    {
      method: "POST",
      path: "/api/trpc/exports.generateReport",
      description: "Generate PDF report for a recording",
      auth: true,
      example: `{
  "recordingId": 1
}`,
    },
    {
      method: "POST",
      path: "/api/trpc/batch.uploadBatch",
      description: "Upload multiple recordings for batch processing",
      auth: true,
      example: `{
  "files": [
    {
      "name": "meeting1.mp3",
      "size": 5242880,
      "base64": "..."
    }
  ]
}`,
    },
    {
      method: "GET",
      path: "/api/trpc/batch.listBatches",
      description: "Get all user's batch processing jobs",
      auth: true,
      example: "No parameters required",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">API Documentation</h1>
            <p className="text-cyan-200 mt-2">ChorusCall.ai tRPC API Reference</p>
          </div>
          <Button variant="outline" onClick={() => navigate("/")} className="text-white border-white hover:bg-white hover:text-slate-900">
            <Home className="w-4 h-4 mr-2" />
            Home
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Overview */}
        <Card className="p-6 bg-white border border-gray-200 shadow-sm mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Overview</h2>
          <p className="text-gray-700 mb-4">
            ChorusCall.ai provides a tRPC API for processing audio recordings with AI-powered analysis. All endpoints require authentication via Manus OAuth.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">Base URL</h3>
              <code className="text-sm text-blue-800">/api/trpc</code>
            </div>
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <h3 className="font-semibold text-green-900 mb-2">Authentication</h3>
              <code className="text-sm text-green-800">Manus OAuth</code>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
              <h3 className="font-semibold text-purple-900 mb-2">Content Type</h3>
              <code className="text-sm text-purple-800">application/json</code>
            </div>
          </div>
        </Card>

        {/* Endpoints */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Endpoints</h2>

          {endpoints.map((endpoint, idx) => (
            <Card key={idx} className="p-6 bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold text-white ${
                      endpoint.method === "GET"
                        ? "bg-blue-600"
                        : endpoint.method === "POST"
                          ? "bg-green-600"
                          : endpoint.method === "PUT"
                            ? "bg-orange-600"
                            : "bg-red-600"
                    }`}
                  >
                    {endpoint.method}
                  </span>
                  <code className="text-sm font-mono text-slate-900 bg-gray-100 px-3 py-2 rounded">{endpoint.path}</code>
                </div>
                {endpoint.auth && <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-3 py-1 rounded-full">🔒 Auth Required</span>}
              </div>

              <p className="text-gray-700 mb-4">{endpoint.description}</p>

              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold text-gray-900">Example Request</h4>
                  <button
                    onClick={() => copyToClipboard(endpoint.example, endpoint.path)}
                    className="flex items-center gap-2 text-xs text-gray-600 hover:text-gray-900"
                  >
                    {copiedEndpoint === endpoint.path ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-xs overflow-x-auto text-gray-800 font-mono">{endpoint.example}</pre>
              </div>
            </Card>
          ))}
        </div>

        {/* Authentication */}
        <Card className="p-6 bg-white border border-gray-200 shadow-sm mt-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Authentication</h2>
          <p className="text-gray-700 mb-4">All API requests require authentication via Manus OAuth. Include the session cookie with each request:</p>
          <div className="bg-gray-50 rounded-lg p-4">
            <pre className="text-sm overflow-x-auto text-gray-800 font-mono">
              {`curl -X POST /api/trpc/recordings.list \\
  -H "Content-Type: application/json" \\
  -H "Cookie: session=your_session_token" \\
  -d '{"input": {}}'`}
            </pre>
          </div>
        </Card>

        {/* Error Handling */}
        <Card className="p-6 bg-white border border-gray-200 shadow-sm mt-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Error Handling</h2>
          <div className="space-y-4">
            <div className="border-l-4 border-red-500 pl-4">
              <h3 className="font-semibold text-red-900">401 Unauthorized</h3>
              <p className="text-gray-700 text-sm mt-1">User is not authenticated. Please log in first.</p>
            </div>
            <div className="border-l-4 border-orange-500 pl-4">
              <h3 className="font-semibold text-orange-900">400 Bad Request</h3>
              <p className="text-gray-700 text-sm mt-1">Invalid request parameters or file format.</p>
            </div>
            <div className="border-l-4 border-purple-500 pl-4">
              <h3 className="font-semibold text-purple-900">500 Server Error</h3>
              <p className="text-gray-700 text-sm mt-1">Processing error. Please try again later.</p>
            </div>
          </div>
        </Card>

        {/* Footer */}
        <div className="mt-12 text-center text-gray-600">
          <p>For support, contact: support@choruscall.ai</p>
        </div>
      </div>
    </div>
  );
}
