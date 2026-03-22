import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Eye, Plus, CheckCircle, Clock } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function ComplianceReports() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [reportType, setReportType] = useState<"SOC2" | "ISO27001" | "GDPR" | "HIPAA">("SOC2");
  const [reportPeriod, setReportPeriod] = useState<"monthly" | "quarterly" | "annual">("monthly");
  const [distributionEmails, setDistributionEmails] = useState("");

  const { data: reports, isLoading, refetch } = trpc.compliance.getReports.useQuery();
  const generateMutation = trpc.compliance.generateReport.useMutation({
    onSuccess: () => {
      toast.success("Report generated successfully");
      setIsOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to generate report: ${error.message}`);
    },
  });

  const exportMutation = trpc.compliance.exportReport.useMutation({
    onSuccess: (data) => {
      if (data.url) {
        window.open(data.url, "_blank");
      } else {
        toast.success("Report export started");
      }
    },
    onError: (error) => {
      toast.error(`Failed to export report: ${error.message}`);
    },
  });

  const handleGenerateReport = () => {
    const emails = distributionEmails
      .split(",")
      .map((e) => e.trim())
      .filter((e) => e.length > 0);

    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - (reportPeriod === "annual" ? 12 : reportPeriod === "quarterly" ? 3 : 1));

    generateMutation.mutate({
      reportType,
      reportPeriod,
      periodStartDate: startDate,
      periodEndDate: new Date(),
      distributionList: emails.length > 0 ? emails : undefined,
    });
  };

  const handleExport = (reportId: number, format: "pdf" | "html") => {
    exportMutation.mutate({ reportId, format });
  };

  const getStatusBadge = (status: string) => {
    const statusMap: { [key: string]: { color: string; icon: any } } = {
      draft: { color: "bg-yellow-100 text-yellow-800", icon: Clock },
      review: { color: "bg-blue-100 text-blue-800", icon: Clock },
      approved: { color: "bg-green-100 text-green-800", icon: CheckCircle },
      published: { color: "bg-green-100 text-green-800", icon: CheckCircle },
    };

    const config = statusMap[status] || statusMap.draft;
    const Icon = config.icon;

    return (
      <Badge className={config.color}>
        <Icon className="w-3 h-3 mr-1" />
        {status}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Compliance Reports</h1>
            <p className="text-slate-600">Generate SOC2, ISO 27001, GDPR, and HIPAA compliance reports</p>
          </div>
          <Button onClick={() => setIsOpen(true)} className="bg-cyan-600 hover:bg-cyan-700">
            <Plus className="w-4 h-4 mr-2" />
            Generate Report
          </Button>
        </div>

        {/* Reports Grid */}
        {isLoading ? (
          <div className="text-center py-12">Loading reports...</div>
        ) : reports && reports.length > 0 ? (
          <div className="grid gap-6">
            {reports.map((report: any) => (
              <Card key={report.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-start gap-4">
                    <FileText className="w-8 h-8 text-cyan-600 mt-1" />
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">{report.reportType} Report</h3>
                      <p className="text-sm text-slate-600">
                        {new Date(report.periodStartDate).toLocaleDateString()} -{" "}
                        {new Date(report.periodEndDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  {getStatusBadge(report.status)}
                </div>

                <div className="grid grid-cols-4 gap-4 mb-6 py-4 border-t border-b">
                  <div>
                    <p className="text-xs text-slate-600 mb-1">Recordings Processed</p>
                    <p className="text-lg font-semibold text-slate-900">
                      {report.metrics?.totalRecordingsProcessed || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600 mb-1">Compliance Score</p>
                    <p className="text-lg font-semibold text-green-600">
                      {report.metrics?.dataRetentionCompliance || 0}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600 mb-1">Audit Events</p>
                    <p className="text-lg font-semibold text-slate-900">
                      {report.auditTrailSummary?.totalAuditEvents || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600 mb-1">Recommendations</p>
                    <p className="text-lg font-semibold text-slate-900">{report.recommendations?.length || 0}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setSelectedReport(report)}
                    className="flex-1"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    View Details
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleExport(report.id, "html")}
                    disabled={exportMutation.isPending}
                    className="flex-1"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export HTML
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleExport(report.id, "pdf")}
                    disabled={exportMutation.isPending}
                    className="flex-1"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export PDF
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 mb-4">No compliance reports yet</p>
            <Button onClick={() => setIsOpen(true)} className="bg-cyan-600 hover:bg-cyan-700">
              Generate Your First Report
            </Button>
          </Card>
        )}
      </div>

      {/* Generate Report Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Generate Compliance Report</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">Report Type</label>
              <Select value={reportType} onValueChange={(value: any) => setReportType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SOC2">SOC 2 Type II</SelectItem>
                  <SelectItem value="ISO27001">ISO 27001:2022</SelectItem>
                  <SelectItem value="GDPR">GDPR Compliance</SelectItem>
                  <SelectItem value="HIPAA">HIPAA Compliance</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">Report Period</label>
              <Select value={reportPeriod} onValueChange={(value: any) => setReportPeriod(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="annual">Annual</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">
                Distribution Emails (comma-separated)
              </label>
              <Input
                placeholder="john@example.com, jane@example.com"
                value={distributionEmails}
                onChange={(e) => setDistributionEmails(e.target.value)}
              />
            </div>

            <Button
              onClick={handleGenerateReport}
              disabled={generateMutation.isPending}
              className="w-full bg-cyan-600 hover:bg-cyan-700"
            >
              {generateMutation.isPending ? "Generating..." : "Generate Report"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Report Details Modal */}
      <Dialog open={!!selectedReport} onOpenChange={() => setSelectedReport(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedReport?.reportType} Report Details</DialogTitle>
          </DialogHeader>

          {selectedReport && (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-slate-900 mb-2">Executive Summary</h3>
                <p className="text-slate-600 text-sm">{selectedReport.executiveSummary}</p>
              </div>

              {selectedReport.sections && selectedReport.sections.length > 0 && (
                <div>
                  <h3 className="font-semibold text-slate-900 mb-3">Report Sections</h3>
                  <div className="space-y-3">
                    {selectedReport.sections.map((section: any, idx: number) => (
                      <div key={idx} className="border border-slate-200 rounded-lg p-3">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium text-slate-900">{section.title}</h4>
                          <Badge className={section.status === "compliant" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                            {section.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-600 mb-2">{section.content}</p>
                        {section.findings && section.findings.length > 0 && (
                          <ul className="text-sm text-slate-600 list-disc list-inside">
                            {section.findings.map((finding: string, i: number) => (
                              <li key={i}>{finding}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedReport.recommendations && selectedReport.recommendations.length > 0 && (
                <div>
                  <h3 className="font-semibold text-slate-900 mb-3">Recommendations</h3>
                  <div className="space-y-2">
                    {selectedReport.recommendations.map((rec: any, idx: number) => (
                      <div key={idx} className="border-l-4 border-orange-400 bg-orange-50 p-3 rounded">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-slate-900">{rec.description}</p>
                            <p className="text-sm text-slate-600 mt-1">{rec.action}</p>
                          </div>
                          <Badge className={`bg-${rec.priority === "critical" ? "red" : rec.priority === "high" ? "orange" : "yellow"}-100 text-${rec.priority === "critical" ? "red" : rec.priority === "high" ? "orange" : "yellow"}-800`}>
                            {rec.priority}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
