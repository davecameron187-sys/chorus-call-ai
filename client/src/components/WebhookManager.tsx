import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus, Send, Copy, Check } from "lucide-react";

interface Webhook {
  id: number;
  platform: "slack" | "teams";
  name: string;
  webhookUrl: string;
  isActive: boolean;
  testMessageSent: boolean;
  lastUsedAt?: string;
}

export function WebhookManager() {
  const [webhooks, setWebhooks] = useState<Webhook[]>([
    {
      id: 1,
      platform: "slack",
      name: "Critical Alerts",
      webhookUrl: "https://hooks.slack.com/services/...",
      isActive: true,
      testMessageSent: true,
      lastUsedAt: "2 hours ago",
    },
    {
      id: 2,
      platform: "teams",
      name: "Daily Reports",
      webhookUrl: "https://outlook.webhook.office.com/...",
      isActive: true,
      testMessageSent: false,
    },
  ]);

  const [newWebhook, setNewWebhook] = useState({ name: "", url: "", platform: "slack" as const });
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const handleAddWebhook = () => {
    if (newWebhook.name && newWebhook.url) {
      const webhook: Webhook = {
        id: Math.max(...webhooks.map((w) => w.id), 0) + 1,
        platform: newWebhook.platform,
        name: newWebhook.name,
        webhookUrl: newWebhook.url,
        isActive: true,
        testMessageSent: false,
      };
      setWebhooks([...webhooks, webhook]);
      setNewWebhook({ name: "", url: "", platform: "slack" });
    }
  };

  const handleDeleteWebhook = (id: number) => {
    setWebhooks(webhooks.filter((w) => w.id !== id));
  };

  const handleTestWebhook = (id: number) => {
    const webhook = webhooks.find((w) => w.id === id);
    if (webhook) {
      setWebhooks(
        webhooks.map((w) =>
          w.id === id ? { ...w, testMessageSent: true, lastUsedAt: "just now" } : w
        )
      );
    }
  };

  const handleCopyUrl = (url: string, id: number) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add New Webhook</CardTitle>
          <CardDescription>Configure Slack or Teams notifications for critical alerts</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              placeholder="Webhook name (e.g., Critical Alerts)"
              value={newWebhook.name}
              onChange={(e) => setNewWebhook({ ...newWebhook, name: e.target.value })}
            />
            <select
              className="px-3 py-2 border border-gray-300 rounded-md"
              value={newWebhook.platform}
              onChange={(e) =>
                setNewWebhook({ ...newWebhook, platform: e.target.value as "slack" | "teams" })
              }
            >
              <option value="slack">Slack</option>
              <option value="teams">Microsoft Teams</option>
            </select>
            <Input
              placeholder="Webhook URL"
              value={newWebhook.url}
              onChange={(e) => setNewWebhook({ ...newWebhook, url: e.target.value })}
              type="password"
            />
          </div>
          <Button onClick={handleAddWebhook} className="w-full md:w-auto">
            <Plus className="w-4 h-4 mr-2" />
            Add Webhook
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Active Webhooks</CardTitle>
          <CardDescription>{webhooks.length} webhook(s) configured</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {webhooks.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No webhooks configured yet</p>
            ) : (
              webhooks.map((webhook) => (
                <div
                  key={webhook.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold">{webhook.name}</h3>
                      <Badge variant={webhook.platform === "slack" ? "default" : "secondary"}>
                        {webhook.platform.toUpperCase()}
                      </Badge>
                      {webhook.isActive && <Badge variant="outline">Active</Badge>}
                      {webhook.testMessageSent && (
                        <Badge variant="outline" className="bg-green-50 text-green-700">
                          ✓ Tested
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <code className="bg-gray-100 px-2 py-1 rounded text-xs truncate flex-1">
                        {webhook.webhookUrl.substring(0, 50)}...
                      </code>
                      <button
                        onClick={() => handleCopyUrl(webhook.webhookUrl, webhook.id)}
                        className="p-1 hover:bg-gray-200 rounded"
                      >
                        {copiedId === webhook.id ? (
                          <Check className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {webhook.lastUsedAt && (
                      <p className="text-xs text-gray-500 mt-1">Last used: {webhook.lastUsedAt}</p>
                    )}
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTestWebhook(webhook.id)}
                    >
                      <Send className="w-4 h-4 mr-1" />
                      Test
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteWebhook(webhook.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notification Types</CardTitle>
          <CardDescription>These events will trigger webhook notifications</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { title: "Large Upload", desc: "File > 500MB uploaded" },
              { title: "Processing Failed", desc: "Recording analysis failed" },
              { title: "Anomaly Detected", desc: "Metric deviation > threshold" },
              { title: "Quota Exceeded", desc: "Operator quota limit reached" },
              { title: "Daily Report", desc: "Scheduled daily summary" },
              { title: "Critical Alert", desc: "System-level issues" },
            ].map((notif, idx) => (
              <div key={idx} className="p-3 border border-gray-200 rounded-lg">
                <h4 className="font-semibold text-sm">{notif.title}</h4>
                <p className="text-xs text-gray-600">{notif.desc}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
