import { useState } from "react";
import { Home, Send, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function IntegrationSettings() {
  const [, navigate] = useLocation();
  const [slackUrl, setSlackUrl] = useState("");
  const [teamsUrl, setTeamsUrl] = useState("");
  const [slackTesting, setSlackTesting] = useState(false);
  const [teamsTesting, setTeamsTesting] = useState(false);

  const configureSlackMutation = trpc.integrations.configureSlack.useMutation();
  const configureTeamsMutation = trpc.integrations.configureTeams.useMutation();
  const testSlackMutation = trpc.integrations.testSlack.useMutation();
  const testTeamsMutation = trpc.integrations.testTeams.useMutation();
  const statusQuery = trpc.integrations.getStatus.useQuery();

  const handleConfigureSlack = async () => {
    try {
      await configureSlackMutation.mutateAsync({
        webhookUrl: slackUrl,
        enabled: true,
      });
      alert("Slack integration configured successfully!");
    } catch (error) {
      alert("Failed to configure Slack integration");
    }
  };

  const handleConfigureTeams = async () => {
    try {
      await configureTeamsMutation.mutateAsync({
        webhookUrl: teamsUrl,
        enabled: true,
      });
      alert("Teams integration configured successfully!");
    } catch (error) {
      alert("Failed to configure Teams integration");
    }
  };

  const handleTestSlack = async () => {
    setSlackTesting(true);
    try {
      const result = await testSlackMutation.mutateAsync({
        webhookUrl: slackUrl,
      });
      alert(result.message);
    } catch (error) {
      alert("Failed to send test notification");
    } finally {
      setSlackTesting(false);
    }
  };

  const handleTestTeams = async () => {
    setTeamsTesting(true);
    try {
      const result = await testTeamsMutation.mutateAsync({
        webhookUrl: teamsUrl,
      });
      alert(result.message);
    } catch (error) {
      alert("Failed to send test notification");
    } finally {
      setTeamsTesting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Slack & Teams Integration</h1>
            <p className="text-cyan-200 mt-2">Send analysis results to your messaging platforms</p>
          </div>
          <Button variant="outline" onClick={() => navigate("/dashboard")} className="text-white border-white hover:bg-white hover:text-slate-900">
            <Home className="w-4 h-4 mr-2" />
            Dashboard
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Slack Integration */}
          <Card className="p-6 bg-white border border-gray-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
                S
              </div>
              <h2 className="text-xl font-bold text-slate-900">Slack Integration</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Webhook URL</label>
                <Input
                  value={slackUrl}
                  onChange={(e) => setSlackUrl(e.target.value)}
                  placeholder="https://hooks.slack.com/services/YOUR/WEBHOOK/URL"
                  className="w-full"
                />
                <p className="text-xs text-gray-600 mt-1">
                  Get your webhook URL from{" "}
                  <a href="https://api.slack.com/apps" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    Slack App Directory
                  </a>
                </p>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleConfigureSlack} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
                  Configure
                </Button>
                <Button onClick={handleTestSlack} disabled={!slackUrl || slackTesting} variant="outline" className="flex-1">
                  {slackTesting ? "Testing..." : "Test"}
                </Button>
              </div>

              {statusQuery.data?.slack.configured && (
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm">Slack integration active</span>
                </div>
              )}
            </div>
          </Card>

          {/* Teams Integration */}
          <Card className="p-6 bg-white border border-gray-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                T
              </div>
              <h2 className="text-xl font-bold text-slate-900">Teams Integration</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Webhook URL</label>
                <Input
                  value={teamsUrl}
                  onChange={(e) => setTeamsUrl(e.target.value)}
                  placeholder="https://outlook.webhook.office.com/webhookb2/YOUR/WEBHOOK/URL"
                  className="w-full"
                />
                <p className="text-xs text-gray-600 mt-1">
                  Get your webhook URL from{" "}
                  <a href="https://teams.microsoft.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    Microsoft Teams
                  </a>
                </p>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleConfigureTeams} className="flex-1 bg-purple-600 hover:bg-purple-700 text-white">
                  Configure
                </Button>
                <Button onClick={handleTestTeams} disabled={!teamsUrl || teamsTesting} variant="outline" className="flex-1">
                  {teamsTesting ? "Testing..." : "Test"}
                </Button>
              </div>

              {statusQuery.data?.teams.configured && (
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm">Teams integration active</span>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Features */}
        <Card className="p-6 bg-blue-50 border border-blue-200 shadow-sm mt-6">
          <h3 className="font-bold text-blue-900 mb-3">📢 What You'll Get</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="font-medium text-blue-900 mb-1">✅ Recording Complete</p>
              <p className="text-sm text-blue-800">Get notified when analysis is ready</p>
            </div>
            <div>
              <p className="font-medium text-blue-900 mb-1">📊 Instant Insights</p>
              <p className="text-sm text-blue-800">See sentiment, engagement, and inclusivity scores</p>
            </div>
            <div>
              <p className="font-medium text-blue-900 mb-1">🔗 Direct Links</p>
              <p className="text-sm text-blue-800">Click to view full results in ChorusCall.ai</p>
            </div>
          </div>
        </Card>

        {/* Setup Guide */}
        <Card className="p-6 bg-white border border-gray-200 shadow-sm mt-6">
          <h3 className="font-bold text-slate-900 mb-4">📚 Setup Guide</h3>

          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-slate-900 mb-2">For Slack:</h4>
              <ol className="list-decimal list-inside text-sm text-gray-700 space-y-1">
                <li>Go to your Slack workspace settings</li>
                <li>Create a new Incoming Webhook</li>
                <li>Copy the webhook URL</li>
                <li>Paste it above and click Configure</li>
                <li>Click Test to verify it works</li>
              </ol>
            </div>

            <div>
              <h4 className="font-medium text-slate-900 mb-2">For Teams:</h4>
              <ol className="list-decimal list-inside text-sm text-gray-700 space-y-1">
                <li>Open your Teams channel</li>
                <li>Click the three dots and select Connectors</li>
                <li>Search for Incoming Webhook</li>
                <li>Configure and copy the webhook URL</li>
                <li>Paste it above and click Configure</li>
              </ol>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
