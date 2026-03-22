import { useState } from "react";
import { Home, Plus, Trash2, Pause, Play, Eye, CheckCircle, AlertCircle, Clock, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function RetentionPolicies() {
  const [, navigate] = useLocation();
  const [showNewPolicy, setShowNewPolicy] = useState(false);
  const [policyName, setPolicyName] = useState("");
  const [retentionDays, setRetentionDays] = useState(30);
  const [notifyDaysBefore, setNotifyDaysBefore] = useState(7);
  const [notificationEmails, setNotificationEmails] = useState("");

  const policiesQuery = trpc.retention.getPolicies.useQuery();
  const statsQuery = trpc.retention.getStats.useQuery();
  const auditLogQuery = trpc.retention.getAuditLog.useQuery({ limit: 10 });

  const createPolicyMutation = trpc.retention.createPolicy.useMutation();
  const dryRunMutation = trpc.retention.dryRunPolicy.useMutation();
  const executeMutation = trpc.retention.executePolicy.useMutation();
  const pauseMutation = trpc.retention.pausePolicy.useMutation();
  const resumeMutation = trpc.retention.resumePolicy.useMutation();
  const deleteMutation = trpc.retention.deletePolicy.useMutation();

  const handleCreatePolicy = async () => {
    if (!policyName.trim()) {
      alert("Please enter a policy name");
      return;
    }

    try {
      await createPolicyMutation.mutateAsync({
        name: policyName,
        retentionDays,
        notifyDaysBefore,
        notificationEmails: notificationEmails
          .split(",")
          .map((e) => e.trim())
          .filter((e) => e),
      });

      setPolicyName("");
      setRetentionDays(30);
      setNotifyDaysBefore(7);
      setNotificationEmails("");
      setShowNewPolicy(false);
      policiesQuery.refetch();
      alert("Policy created successfully!");
    } catch (error) {
      alert("Failed to create policy");
    }
  };

  const handleDryRun = async (policyId: number) => {
    try {
      const result = await dryRunMutation.mutateAsync({ policyId });
      alert(
        `Dry run: ${result.recordingsToDelete} recordings would be deleted (${(result.totalSizeToDelete / 1024 / 1024).toFixed(2)} MB)`
      );
    } catch (error) {
      alert("Failed to run dry run");
    }
  };

  const handleExecute = async (policyId: number) => {
    if (confirm("Are you sure you want to execute this policy and delete recordings?")) {
      try {
        const result = await executeMutation.mutateAsync({ policyId });
        alert(
          `Execution complete: ${result.recordingsDeleted} recordings deleted, ${result.recordingsFailed} failed`
        );
        policiesQuery.refetch();
        auditLogQuery.refetch();
      } catch (error) {
        alert("Failed to execute policy");
      }
    }
  };

  const handlePause = async (policyId: number) => {
    try {
      await pauseMutation.mutateAsync({ policyId });
      policiesQuery.refetch();
      alert("Policy paused successfully!");
    } catch (error) {
      alert("Failed to pause policy");
    }
  };

  const handleResume = async (policyId: number) => {
    try {
      await resumeMutation.mutateAsync({ policyId });
      policiesQuery.refetch();
      alert("Policy resumed successfully!");
    } catch (error) {
      alert("Failed to resume policy");
    }
  };

  const handleDelete = async (policyId: number) => {
    if (confirm("Are you sure you want to delete this policy?")) {
      try {
        await deleteMutation.mutateAsync({ policyId });
        policiesQuery.refetch();
        alert("Policy deleted successfully!");
      } catch (error) {
        alert("Failed to delete policy");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Clock className="w-8 h-8" />
              Data Retention Policies
            </h1>
            <p className="text-purple-200 mt-2">Automatically delete old recordings based on retention rules</p>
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
        {/* Statistics */}
        {statsQuery.data && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="p-4 bg-white border border-gray-200 shadow-sm">
              <div className="text-sm text-gray-600 mb-1">Active Policies</div>
              <div className="text-2xl font-bold text-slate-900">{statsQuery.data.activePolicies}</div>
            </Card>
            <Card className="p-4 bg-white border border-gray-200 shadow-sm">
              <div className="text-sm text-gray-600 mb-1">Total Policies</div>
              <div className="text-2xl font-bold text-slate-900">{statsQuery.data.totalPolicies}</div>
            </Card>
            <Card className="p-4 bg-white border border-gray-200 shadow-sm">
              <div className="text-sm text-gray-600 mb-1">Recordings Deleted</div>
              <div className="text-2xl font-bold text-slate-900">{statsQuery.data.totalRecordingsDeleted}</div>
            </Card>
            <Card className="p-4 bg-white border border-gray-200 shadow-sm">
              <div className="text-sm text-gray-600 mb-1">Storage Freed</div>
              <div className="text-2xl font-bold text-slate-900">
                {(statsQuery.data.totalSizeDeleted / 1024 / 1024 / 1024).toFixed(2)} GB
              </div>
            </Card>
          </div>
        )}

        {/* Create Policy */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Retention Policies</h2>
          <Button
            onClick={() => setShowNewPolicy(!showNewPolicy)}
            className="bg-purple-600 hover:bg-purple-700 text-white flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Policy
          </Button>
        </div>

        {showNewPolicy && (
          <Card className="p-6 bg-purple-50 border border-purple-200 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-4">Create New Retention Policy</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Policy Name</label>
                <input
                  type="text"
                  value={policyName}
                  onChange={(e) => setPolicyName(e.target.value)}
                  placeholder="e.g., Delete recordings older than 30 days"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Retention Days</label>
                  <input
                    type="number"
                    value={retentionDays}
                    onChange={(e) => setRetentionDays(parseInt(e.target.value))}
                    min="1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Notify Days Before</label>
                  <input
                    type="number"
                    value={notifyDaysBefore}
                    onChange={(e) => setNotifyDaysBefore(parseInt(e.target.value))}
                    min="1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Notification Emails</label>
                <input
                  type="text"
                  value={notificationEmails}
                  onChange={(e) => setNotificationEmails(e.target.value)}
                  placeholder="email1@example.com, email2@example.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleCreatePolicy}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Create Policy
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowNewPolicy(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Policies List */}
        <div className="space-y-3">
          {policiesQuery.data && policiesQuery.data.length > 0 ? (
            policiesQuery.data.map((policy: any) => (
              <Card key={policy.id} className="p-4 bg-white border border-gray-200 shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900">{policy.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Delete recordings older than {policy.retentionDays} days
                    </p>
                    {policy.description && <p className="text-sm text-gray-500 mt-1">{policy.description}</p>}
                  </div>
                  <div className="flex gap-2">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        policy.isActive && !policy.isPaused
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {policy.isPaused ? "Paused" : policy.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>

                <div className="text-sm text-gray-600 mb-3">
                  {policy.recordingsDeletedCount} recordings deleted • Last run:{" "}
                  {policy.lastRunAt ? new Date(policy.lastRunAt).toLocaleDateString() : "Never"}
                </div>

                <div className="flex gap-2 pt-3 border-t border-gray-200 flex-wrap">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDryRun(policy.id)}
                    className="flex items-center justify-center gap-1"
                  >
                    <Eye className="w-3 h-3" />
                    Dry Run
                  </Button>
                  <Button
                    size="sm"
                    className="bg-red-600 hover:bg-red-700 text-white flex items-center justify-center gap-1"
                    onClick={() => handleExecute(policy.id)}
                  >
                    <Zap className="w-3 h-3" />
                    Execute
                  </Button>
                  {policy.isPaused ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleResume(policy.id)}
                      className="flex items-center justify-center gap-1"
                    >
                      <Play className="w-3 h-3" />
                      Resume
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handlePause(policy.id)}
                      className="flex items-center justify-center gap-1"
                    >
                      <Pause className="w-3 h-3" />
                      Pause
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(policy.id)}
                    className="flex items-center justify-center gap-1 text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </Button>
                </div>
              </Card>
            ))
          ) : (
            <Card className="p-6 bg-gray-50 border border-gray-200 shadow-sm text-center">
              <p className="text-gray-600">No retention policies configured yet.</p>
            </Card>
          )}
        </div>

        {/* Deletion Audit Log */}
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Recent Deletions</h2>
          <Card className="p-4 bg-white border border-gray-200 shadow-sm overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gray-200">
                <tr>
                  <th className="text-left py-2 px-3 font-medium text-gray-700">Recording</th>
                  <th className="text-left py-2 px-3 font-medium text-gray-700">Size</th>
                  <th className="text-left py-2 px-3 font-medium text-gray-700">Age</th>
                  <th className="text-left py-2 px-3 font-medium text-gray-700">Reason</th>
                  <th className="text-left py-2 px-3 font-medium text-gray-700">Date</th>
                </tr>
              </thead>
              <tbody>
                {auditLogQuery.data && auditLogQuery.data.length > 0 ? (
                  auditLogQuery.data.map((log: any) => (
                    <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-2 px-3 text-gray-900">{log.recordingName}</td>
                      <td className="py-2 px-3 text-gray-600">
                        {(Number(log.recordingSize) / 1024 / 1024).toFixed(2)} MB
                      </td>
                      <td className="py-2 px-3 text-gray-600">{log.recordingAge} days</td>
                      <td className="py-2 px-3 text-gray-600">{log.deletionReason}</td>
                      <td className="py-2 px-3 text-gray-600">
                        {new Date(log.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-4 px-3 text-center text-gray-600">
                      No deletions yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
        </div>

        {/* Info Panel */}
        <Card className="p-6 bg-amber-50 border border-amber-200 shadow-sm">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-amber-900 mb-2">Compliance & Data Retention</h3>
              <ul className="text-sm text-amber-800 space-y-1">
                <li>✓ Automatically delete recordings based on age or custom rules</li>
                <li>✓ Receive email notifications before recordings are deleted</li>
                <li>✓ Preview deletions with dry-run mode before executing</li>
                <li>✓ Complete audit trail of all deletions for compliance</li>
                <li>✓ Pause/resume policies without deleting them</li>
                <li>✓ Compliant with GDPR, HIPAA, and data retention regulations</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
