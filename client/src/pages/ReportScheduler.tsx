import { useState } from "react";
import { Home, Plus, Trash2, Edit2, Send, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function ReportScheduler() {
  const [, navigate] = useLocation();
  const [showForm, setShowForm] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<number | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    frequency: "weekly" as "daily" | "weekly" | "monthly",
    dayOfWeek: 1,
    dayOfMonth: 1,
    timeOfDay: "09:00",
    recipients: "",
  });

  const schedulesQuery = trpc.reports.getSchedules.useQuery();
  const createMutation = trpc.reports.createSchedule.useMutation();
  const deleteMutation = trpc.reports.deleteSchedule.useMutation();
  const sendNowMutation = trpc.reports.sendNow.useMutation();
  const historyQuery = trpc.reports.getHistory.useQuery(
    { scheduleId: selectedSchedule || undefined },
    { enabled: showHistory && !!selectedSchedule }
  );

  const handleCreateSchedule = async () => {
    try {
      const recipients = formData.recipients
        .split(",")
        .map((r) => r.trim())
        .filter((r) => r);

      await createMutation.mutateAsync({
        name: formData.name,
        description: formData.description,
        frequency: formData.frequency,
        dayOfWeek: formData.frequency === "weekly" ? formData.dayOfWeek : undefined,
        dayOfMonth: formData.frequency === "monthly" ? formData.dayOfMonth : undefined,
        timeOfDay: formData.timeOfDay,
        recipients,
        includeMetrics: {
          sentiment: true,
          engagement: true,
          inclusivity: true,
          speakers: true,
        },
      });

      setFormData({
        name: "",
        description: "",
        frequency: "weekly",
        dayOfWeek: 1,
        dayOfMonth: 1,
        timeOfDay: "09:00",
        recipients: "",
      });
      setShowForm(false);
      schedulesQuery.refetch();
    } catch (error) {
      alert("Failed to create schedule");
    }
  };

  const handleDeleteSchedule = async (scheduleId: number) => {
    if (confirm("Are you sure you want to delete this schedule?")) {
      try {
        await deleteMutation.mutateAsync({ scheduleId });
        schedulesQuery.refetch();
      } catch (error) {
        alert("Failed to delete schedule");
      }
    }
  };

  const handleSendNow = async (scheduleId: number) => {
    try {
      await sendNowMutation.mutateAsync({ scheduleId });
      alert("Report sent successfully!");
    } catch (error) {
      alert("Failed to send report");
    }
  };

  const getFrequencyLabel = (schedule: any) => {
    if (schedule.frequency === "daily") return "Daily";
    if (schedule.frequency === "weekly") return `Weekly (${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][schedule.dayOfWeek]})`;
    if (schedule.frequency === "monthly") return `Monthly (Day ${schedule.dayOfMonth})`;
    return schedule.frequency;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">📊 Report Scheduler</h1>
            <p className="text-cyan-200 mt-2">Set up automated sentiment and engagement reports</p>
          </div>
          <Button variant="outline" onClick={() => navigate("/dashboard")} className="text-white border-white hover:bg-white hover:text-slate-900">
            <Home className="w-4 h-4 mr-2" />
            Dashboard
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Create New Schedule */}
        {!showForm && (
          <Button onClick={() => setShowForm(true)} className="mb-6 bg-cyan-600 hover:bg-cyan-700 text-white flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Create New Schedule
          </Button>
        )}

        {/* Form */}
        {showForm && (
          <Card className="p-6 bg-white border border-gray-200 shadow-sm mb-6">
            <h2 className="font-bold text-lg text-slate-900 mb-4">New Report Schedule</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Schedule Name</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Weekly Team Report"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Frequency</label>
                <select
                  value={formData.frequency}
                  onChange={(e) => setFormData({ ...formData, frequency: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>

              {formData.frequency === "weekly" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Day of Week</label>
                  <select
                    value={formData.dayOfWeek}
                    onChange={(e) => setFormData({ ...formData, dayOfWeek: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value={0}>Sunday</option>
                    <option value={1}>Monday</option>
                    <option value={2}>Tuesday</option>
                    <option value={3}>Wednesday</option>
                    <option value={4}>Thursday</option>
                    <option value={5}>Friday</option>
                    <option value={6}>Saturday</option>
                  </select>
                </div>
              )}

              {formData.frequency === "monthly" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Day of Month</label>
                  <Input
                    type="number"
                    min="1"
                    max="31"
                    value={formData.dayOfMonth}
                    onChange={(e) => setFormData({ ...formData, dayOfMonth: parseInt(e.target.value) })}
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Time of Day</label>
                <Input
                  type="time"
                  value={formData.timeOfDay}
                  onChange={(e) => setFormData({ ...formData, timeOfDay: e.target.value })}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Recipients (comma-separated emails)</label>
                <Input
                  value={formData.recipients}
                  onChange={(e) => setFormData({ ...formData, recipients: e.target.value })}
                  placeholder="team@example.com, manager@example.com"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description (optional)</label>
                <Input
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Add notes about this report..."
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button onClick={handleCreateSchedule} className="bg-cyan-600 hover:bg-cyan-700 text-white">
                Create Schedule
              </Button>
              <Button onClick={() => setShowForm(false)} variant="outline">
                Cancel
              </Button>
            </div>
          </Card>
        )}

        {/* Schedules List */}
        <div className="space-y-3">
          <h2 className="font-bold text-lg text-slate-900 mb-4">Active Schedules</h2>

          {schedulesQuery.data?.map((schedule: any) => (
            <Card key={schedule.id} className="p-4 bg-white border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900">{schedule.name}</h3>
                  <div className="flex gap-4 mt-2 text-sm text-gray-600">
                    <span>📅 {getFrequencyLabel(schedule)}</span>
                    <span>⏰ {schedule.timeOfDay}</span>
                    <span>📧 {schedule.recipients.length} recipient(s)</span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${schedule.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
                      {schedule.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  {schedule.description && <p className="text-sm text-gray-600 mt-2">{schedule.description}</p>}
                  <div className="text-xs text-gray-500 mt-2">
                    {schedule.lastRunAt && <span>Last run: {new Date(schedule.lastRunAt).toLocaleString()}</span>}
                    {schedule.nextRunAt && <span> • Next run: {new Date(schedule.nextRunAt).toLocaleString()}</span>}
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedSchedule(schedule.id);
                      setShowHistory(true);
                    }}
                    className="flex items-center gap-1"
                  >
                    <History className="w-3 h-3" />
                    History
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleSendNow(schedule.id)}
                    className="flex items-center gap-1 text-blue-600 hover:text-blue-700"
                  >
                    <Send className="w-3 h-3" />
                    Send Now
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDeleteSchedule(schedule.id)}
                    className="flex items-center gap-1 text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}

          {schedulesQuery.data?.length === 0 && (
            <Card className="p-8 bg-white border border-gray-200 shadow-sm text-center">
              <p className="text-gray-600">No report schedules yet. Create one to get started!</p>
            </Card>
          )}
        </div>

        {/* Report History */}
        {showHistory && selectedSchedule && (
          <Card className="p-6 bg-white border border-gray-200 shadow-sm mt-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg text-slate-900">Report History</h2>
              <Button onClick={() => setShowHistory(false)} variant="outline" size="sm">
                Close
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-gray-200">
                  <tr>
                    <th className="text-left py-3 px-4 font-bold text-gray-900">Period</th>
                    <th className="text-left py-3 px-4 font-bold text-gray-900">Recordings</th>
                    <th className="text-left py-3 px-4 font-bold text-gray-900">Sent At</th>
                    <th className="text-left py-3 px-4 font-bold text-gray-900">Status</th>
                    <th className="text-left py-3 px-4 font-bold text-gray-900">Recipients</th>
                  </tr>
                </thead>
                <tbody>
                  {historyQuery.data?.history.map((report: any) => (
                    <tr key={report.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-900">{report.period}</td>
                      <td className="py-3 px-4 text-gray-600">{report.recordingCount}</td>
                      <td className="py-3 px-4 text-gray-600">{new Date(report.sentAt).toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${report.status === "sent" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                          {report.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{report.recipients}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {historyQuery.data?.history.length === 0 && (
                <div className="text-center py-8 text-gray-600">No reports sent yet for this schedule.</div>
              )}
            </div>
          </Card>
        )}

        {/* Info Panel */}
        <Card className="p-6 bg-blue-50 border border-blue-200 shadow-sm mt-6">
          <h3 className="font-bold text-blue-900 mb-3">📋 How It Works</h3>
          <div className="text-sm text-blue-800 space-y-2">
            <p>
              <strong>1. Create Schedule:</strong> Set up a new report with frequency (daily, weekly, or monthly) and preferred time.
            </p>
            <p>
              <strong>2. Add Recipients:</strong> Specify email addresses that should receive the report.
            </p>
            <p>
              <strong>3. Automatic Delivery:</strong> Reports are automatically generated and sent on schedule with sentiment, engagement, and inclusivity metrics.
            </p>
            <p>
              <strong>4. Send Anytime:</strong> Use the "Send Now" button to manually trigger a report immediately.
            </p>
            <p>
              <strong>5. Track History:</strong> View all sent reports and their delivery status in the history section.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
