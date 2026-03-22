import { useState } from "react";
import { Home, Plus, Trash2, Edit2, TestTube, ExternalLink, Zap, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function ZapierSettings() {
  const [, navigate] = useLocation();
  const [showNewWebhook, setShowNewWebhook] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [eventType, setEventType] = useState("report_generated");

  const connectionQuery = trpc.zapier.getConnectionStatus.useQuery();
  const templatesQuery = trpc.zapier.getTemplates.useQuery();
  const webhooksQuery = trpc.zapier.listWebhooks.useQuery();
  
  const getAuthUrlMutation = trpc.zapier.getAuthUrl.useMutation();
  const createWebhookMutation = trpc.zapier.createWebhook.useMutation();
  const deleteWebhookMutation = trpc.zapier.deleteWebhook.useMutation();
  const testWebhookMutation = trpc.zapier.testWebhook.useMutation();

  const handleConnectZapier = async () => {
    try {
      const { authUrl } = await getAuthUrlMutation.mutateAsync();
      window.location.href = authUrl;
    } catch (error) {
      alert("Failed to get Zapier auth URL");
    }
  };

  const handleCreateWebhook = async () => {
    if (!webhookUrl.trim()) {
      alert("Please enter a webhook URL");
      return;
    }

    try {
      await createWebhookMutation.mutateAsync({
        webhookUrl,
        eventType: eventType as any,
      });
      setWebhookUrl("");
      setShowNewWebhook(false);
      webhooksQuery.refetch();
      alert("Webhook created successfully!");
    } catch (error) {
      alert("Failed to create webhook");
    }
  };

  const handleDeleteWebhook = async (webhookId: string) => {
    if (confirm("Are you sure you want to delete this webhook?")) {
      try {
        await deleteWebhookMutation.mutateAsync({ webhookId });
        webhooksQuery.refetch();
        alert("Webhook deleted successfully!");
      } catch (error) {
        alert("Failed to delete webhook");
      }
    }
  };

  const handleTestWebhook = async (webhookId: string) => {
    try {
      await testWebhookMutation.mutateAsync({
        webhookId,
        testData: {
          reportName: "Test Report",
          sentiment: 0.75,
          engagement: 0.82,
          inclusivity: 0.68,
        },
      });
      alert("Test webhook sent successfully!");
    } catch (error) {
      alert("Failed to test webhook");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Zap className="w-8 h-8" />
              Zapier Integration
            </h1>
            <p className="text-cyan-200 mt-2">Automate workflows with external apps</p>
          </div>
          <Button
            variant="outline"
            onClick={() => navigate("/dashboard")}
            className="text-white border-white hover:bg-white hover:text-slate-900"
          >
            <Home className="w-4 h-4 mr-2" />
            Dashboard
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Connection Status */}
        <Card className="p-6 bg-white border border-gray-200 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-bold text-lg text-slate-900 mb-2">Connection Status</h2>
              {connectionQuery.data?.isConnected ? (
                <div className="flex items-center gap-2 text-green-600">
                  <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                  <span className="font-medium">Connected</span>
                  <span className="text-sm text-gray-600">({connectionQuery.data.email})</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-gray-600">
                  <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                  <span className="font-medium">Not Connected</span>
                </div>
              )}
            </div>
            <Button
              onClick={handleConnectZapier}
              className="bg-orange-500 hover:bg-orange-600 text-white"
            >
              {connectionQuery.data?.isConnected ? "Reconnect" : "Connect"} Zapier
            </Button>
          </div>
        </Card>

        {/* Zap Templates */}
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Pre-Built Zap Templates</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templatesQuery.data?.map((template: any) => (
              <Card key={template.id} className="p-4 bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-bold text-slate-900">{template.name}</h3>
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                    {template.category}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-4">{template.description}</p>
                <Button
                  size="sm"
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-3 h-3" />
                  Use Template
                </Button>
              </Card>
            ))}
          </div>
        </div>

        {/* Webhooks */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-slate-900">Custom Webhooks</h2>
            <Button
              onClick={() => setShowNewWebhook(!showNewWebhook)}
              className="bg-cyan-600 hover:bg-cyan-700 text-white flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              New Webhook
            </Button>
          </div>

          {/* New Webhook Form */}
          {showNewWebhook && (
            <Card className="p-6 bg-blue-50 border border-blue-200 shadow-sm mb-4">
              <h3 className="font-bold text-slate-900 mb-4">Create New Webhook</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Webhook URL
                  </label>
                  <input
                    type="url"
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    placeholder="https://hooks.zapier.com/hooks/catch/..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Event Type
                  </label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="report_generated">Report Generated</option>
                    <option value="report_sent">Report Sent</option>
                    <option value="analysis_complete">Analysis Complete</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={handleCreateWebhook}
                    className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white"
                  >
                    Create Webhook
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowNewWebhook(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* Webhooks List */}
          <div className="space-y-3">
            {webhooksQuery.data && webhooksQuery.data.length > 0 ? (
              webhooksQuery.data.map((webhook: any) => (
                <Card key={webhook.id} className="p-4 bg-white border border-gray-200 shadow-sm">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-bold text-slate-900">{webhook.eventType}</h3>
                      <p className="text-sm text-gray-600 mt-1 break-all">{webhook.webhookUrl}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${webhook.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
                      {webhook.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="flex gap-2 pt-3 border-t border-gray-200">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleTestWebhook(webhook.id)}
                      className="flex-1 flex items-center justify-center gap-1"
                    >
                      <TestTube className="w-3 h-3" />
                      Test
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteWebhook(webhook.id)}
                      className="flex-1 flex items-center justify-center gap-1 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-3 h-3" />
                      Delete
                    </Button>
                  </div>
                </Card>
              ))
            ) : (
              <Card className="p-6 bg-gray-50 border border-gray-200 shadow-sm text-center">
                <p className="text-gray-600">No webhooks configured yet.</p>
              </Card>
            )}
          </div>
        </div>

        {/* Info Panel */}
        <Card className="p-6 bg-amber-50 border border-amber-200 shadow-sm">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-amber-900 mb-2">How Zapier Integration Works</h3>
              <ul className="text-sm text-amber-800 space-y-1">
                <li>✓ Connect your Zapier account to ChorusCall.ai</li>
                <li>✓ Choose from pre-built Zap templates or create custom webhooks</li>
                <li>✓ When reports are generated, events are automatically sent to Zapier</li>
                <li>✓ Zapier triggers your configured workflows (Slack, Google Drive, Jira, etc.)</li>
                <li>✓ Monitor webhook activity and retry failed events</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
