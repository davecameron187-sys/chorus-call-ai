import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Home, Plus, Trash2, CheckCircle, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function WebhookSettings() {
  const [, navigate] = useLocation();
  const [webhookUrl, setWebhookUrl] = useState("");
  const [selectedEvents, setSelectedEvents] = useState<string[]>(["recording.completed"]);

  const webhooksQuery = trpc.webhooks.list.useQuery();
  const registerWebhookMutation = trpc.webhooks.register.useMutation();
  const deleteWebhookMutation = trpc.webhooks.delete.useMutation();
  const toggleWebhookMutation = trpc.webhooks.toggle.useMutation();

  const handleRegister = async () => {
    if (!webhookUrl) {
      alert("Please enter a webhook URL");
      return;
    }

    try {
      await registerWebhookMutation.mutateAsync({
        url: webhookUrl,
        events: selectedEvents as any,
      });
      setWebhookUrl("");
      setSelectedEvents(["recording.completed"]);
      webhooksQuery.refetch();
      alert("Webhook registered successfully!");
    } catch (error) {
      alert("Failed to register webhook");
    }
  };

  const handleDelete = async (webhookId: string) => {
    if (confirm("Are you sure you want to delete this webhook?")) {
      try {
        await deleteWebhookMutation.mutateAsync({ webhookId });
        webhooksQuery.refetch();
      } catch (error) {
        alert("Failed to delete webhook");
      }
    }
  };

  const handleToggle = async (webhookId: string, active: boolean) => {
    try {
      await toggleWebhookMutation.mutateAsync({ webhookId, active: !active });
      webhooksQuery.refetch();
    } catch (error) {
      alert("Failed to toggle webhook");
    }
  };

  const eventOptions = [
    { id: "recording.completed", label: "Recording Completed" },
    { id: "recording.failed", label: "Recording Failed" },
    { id: "batch.completed", label: "Batch Completed" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Webhook Management</h1>
            <p className="text-cyan-200 mt-2">Subscribe to events and integrate with external systems</p>
          </div>
          <Button variant="outline" onClick={() => navigate("/dashboard")} className="text-white border-white hover:bg-white hover:text-slate-900">
            <Home className="w-4 h-4 mr-2" />
            Dashboard
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto p-6">
        {/* Register Webhook */}
        <Card className="p-6 bg-white border border-gray-200 shadow-sm mb-8">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Register New Webhook</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Webhook URL</label>
              <Input
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://your-domain.com/webhooks/choruscall"
                className="w-full"
              />
              <p className="text-xs text-gray-600 mt-1">Must be a valid HTTPS URL that accepts POST requests</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Subscribe to Events</label>
              <div className="space-y-2">
                {eventOptions.map((event) => (
                  <label key={event.id} className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedEvents.includes(event.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedEvents([...selectedEvents, event.id]);
                        } else {
                          setSelectedEvents(selectedEvents.filter((id) => id !== event.id));
                        }
                      }}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                    <span className="text-sm text-gray-700">{event.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <Button onClick={handleRegister} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white">
              <Plus className="w-4 h-4" />
              Register Webhook
            </Button>
          </div>
        </Card>

        {/* Active Webhooks */}
        <div>
          <h2 className="text-xl font-bold text-slate-900 mb-4">Active Webhooks</h2>

          {webhooksQuery.data && webhooksQuery.data.length > 0 ? (
            <div className="space-y-4">
              {webhooksQuery.data.map((webhook: any) => (
                <Card key={webhook.id} className="p-6 bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {webhook.active ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-orange-600" />
                        )}
                        <code className="text-sm font-mono text-slate-900 bg-gray-100 px-3 py-1 rounded">{webhook.url}</code>
                      </div>

                      <div className="mt-3">
                        <p className="text-sm font-medium text-gray-700 mb-2">Subscribed Events:</p>
                        <div className="flex flex-wrap gap-2">
                          {webhook.events.map((event: string) => (
                            <span key={event} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                              {event}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-3 text-xs text-gray-600">
                        <p>Created: {new Date(webhook.createdAt).toLocaleDateString()}</p>
                        {webhook.lastTriggeredAt && <p>Last triggered: {new Date(webhook.lastTriggeredAt).toLocaleString()}</p>}
                        {webhook.failureCount > 0 && <p className="text-orange-600">Failures: {webhook.failureCount}</p>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => handleToggle(webhook.id, webhook.active)}
                        variant={webhook.active ? "default" : "outline"}
                        size="sm"
                        className="text-xs"
                      >
                        {webhook.active ? "Disable" : "Enable"}
                      </Button>
                      <Button onClick={() => handleDelete(webhook.id)} variant="destructive" size="sm">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-8 bg-white border border-gray-200 shadow-sm text-center">
              <p className="text-gray-600">No webhooks registered yet. Create one above to get started.</p>
            </Card>
          )}
        </div>

        {/* Documentation */}
        <Card className="p-6 bg-blue-50 border border-blue-200 shadow-sm mt-8">
          <h3 className="font-bold text-blue-900 mb-3">📚 Webhook Documentation</h3>
          <p className="text-sm text-blue-800 mb-3">
            When an event occurs, we'll send a POST request to your webhook URL with the following payload:
          </p>
          <pre className="bg-white p-3 rounded text-xs overflow-x-auto border border-blue-200">
            {`{
  "id": "webhook-delivery-id",
  "timestamp": "2026-03-22T10:30:00Z",
  "eventType": "recording.completed",
  "data": {
    "recordingId": 123,
    "recordingName": "Q1 Planning Meeting",
    "sentimentScore": 0.855,
    "engagementScore": 0.723,
    "inclusivityScore": 0.912
  }
}`}
          </pre>
        </Card>
      </div>
    </div>
  );
}
