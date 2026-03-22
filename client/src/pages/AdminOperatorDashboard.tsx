import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, LogOut, Users, Activity, TrendingUp, Clock, AlertCircle } from "lucide-react";
import { useState } from "react";

export default function AdminOperatorDashboard() {
  const { user, isAuthenticated, loading, logout } = useAuth({ redirectOnUnauthenticated: true });
  const [selectedOperatorId, setSelectedOperatorId] = useState<number | null>(null);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 max-w-md">
          <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>
          <p className="text-gray-600 mb-6">You must be logged in to access the admin dashboard.</p>
          <Button onClick={() => window.location.href = "/"} className="w-full">
            Return to Home
          </Button>
        </Card>
      </div>
    );
  }

  // Mock operator data
  const operators = [
    { id: 1, name: "Graham", email: "graham@chorusai.demo", recordings: 12, actions: 45, lastActive: "2 hours ago" },
    { id: 2, name: "Judith", email: "judith@chorusai.demo", recordings: 8, actions: 32, lastActive: "30 minutes ago" },
    { id: 3, name: "Irene", email: "irene@chorusai.demo", recordings: 15, actions: 58, lastActive: "1 hour ago" },
    { id: 4, name: "Denae", email: "denae@chorusai.demo", recordings: 6, actions: 24, lastActive: "4 hours ago" },
  ];

  const selectedOperator = operators.find(op => op.id === selectedOperatorId);

  // Mock audit log data
  const auditLogs = selectedOperator ? [
    { id: 1, action: "upload", resource: "Recording", details: "meeting-notes.mp4", time: "2 hours ago", status: "success" },
    { id: 2, action: "view", resource: "Recording", details: "Q1-Earnings-Call", time: "1 hour ago", status: "success" },
    { id: 3, action: "analyze", resource: "Recording", details: "meeting-notes.mp4", time: "45 minutes ago", status: "success" },
    { id: 4, action: "export", resource: "Report", details: "Sentiment Analysis", time: "30 minutes ago", status: "success" },
    { id: 5, action: "delete", resource: "Recording", details: "old-recording.wav", time: "15 minutes ago", status: "success" },
  ] : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
            <p className="text-slate-600 mt-1">Operator Activity & Audit Logs</p>
          </div>
          <Button
            variant="outline"
            onClick={logout}
            className="flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Overall Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Operators</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{operators.length}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Recordings</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{operators.reduce((sum, op) => sum + op.recordings, 0)}</p>
              </div>
              <Activity className="w-8 h-8 text-green-500 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Actions</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{operators.reduce((sum, op) => sum + op.actions, 0)}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-500 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Active Now</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">2</p>
              </div>
              <Clock className="w-8 h-8 text-orange-500 opacity-20" />
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-3 gap-8">
          {/* Operators List */}
          <div className="col-span-1">
            <Card className="p-6 bg-white">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Operators</h2>
              <div className="space-y-2">
                {operators.map((operator) => (
                  <button
                    key={operator.id}
                    onClick={() => setSelectedOperatorId(operator.id)}
                    className={`w-full text-left p-3 rounded-lg transition-all ${
                      selectedOperatorId === operator.id
                        ? "bg-blue-50 border-2 border-blue-300"
                        : "bg-slate-50 border border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <p className="font-semibold text-slate-900">{operator.name}</p>
                    <p className="text-sm text-slate-600">{operator.email}</p>
                    <p className="text-xs text-slate-500 mt-1">Active: {operator.lastActive}</p>
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* Operator Details & Audit Log */}
          <div className="col-span-2 space-y-6">
            {selectedOperator ? (
              <>
                {/* Operator Stats */}
                <Card className="p-6 bg-white">
                  <h2 className="text-lg font-bold text-slate-900 mb-4">{selectedOperator.name}'s Activity</h2>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm text-slate-600">Recordings</p>
                      <p className="text-2xl font-bold text-blue-600 mt-1">{selectedOperator.recordings}</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <p className="text-sm text-slate-600">Actions</p>
                      <p className="text-2xl font-bold text-green-600 mt-1">{selectedOperator.actions}</p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <p className="text-sm text-slate-600">Last Active</p>
                      <p className="text-sm font-semibold text-purple-600 mt-1">{selectedOperator.lastActive}</p>
                    </div>
                  </div>
                </Card>

                {/* Audit Log */}
                <Card className="p-6 bg-white">
                  <h2 className="text-lg font-bold text-slate-900 mb-4">Recent Actions</h2>
                  <div className="space-y-3">
                    {auditLogs.map((log) => (
                      <div key={log.id} className="flex items-start gap-4 p-3 bg-slate-50 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-slate-900 capitalize">{log.action}</span>
                            <span className="text-xs px-2 py-1 bg-slate-200 text-slate-700 rounded">{log.resource}</span>
                          </div>
                          <p className="text-sm text-slate-600">{log.details}</p>
                          <p className="text-xs text-slate-500 mt-1">{log.time}</p>
                        </div>
                        <div className="flex-shrink-0">
                          {log.status === "success" ? (
                            <div className="w-2 h-2 bg-green-500 rounded-full mt-1"></div>
                          ) : (
                            <AlertCircle className="w-4 h-4 text-red-500" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </>
            ) : (
              <Card className="p-12 bg-white text-center">
                <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-600">Select an operator to view their activity</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
