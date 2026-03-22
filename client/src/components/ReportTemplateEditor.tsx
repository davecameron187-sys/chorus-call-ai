import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Download, Plus, Edit2, Trash2 } from "lucide-react";

interface ReportTemplate {
  id: number;
  name: string;
  companyName?: string;
  primaryColor: string;
  secondaryColor: string;
  includeCharts: boolean;
  includeSummary: boolean;
  includeOperatorDetails: boolean;
  isDefault: boolean;
}

export function ReportTemplateEditor() {
  const [templates, setTemplates] = useState<ReportTemplate[]>([
    {
      id: 1,
      name: "Standard Report",
      companyName: "ChorusCall.ai",
      primaryColor: "#3b82f6",
      secondaryColor: "#1f2937",
      includeCharts: true,
      includeSummary: true,
      includeOperatorDetails: true,
      isDefault: true,
    },
    {
      id: 2,
      name: "Executive Summary",
      companyName: "ChorusCall.ai",
      primaryColor: "#1e40af",
      secondaryColor: "#111827",
      includeCharts: true,
      includeSummary: true,
      includeOperatorDetails: false,
      isDefault: false,
    },
  ]);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    companyName: "",
    primaryColor: "#3b82f6",
    secondaryColor: "#1f2937",
  });

  const handleAddTemplate = () => {
    if (newTemplate.name) {
      const template: ReportTemplate = {
        id: Math.max(...templates.map((t) => t.id), 0) + 1,
        ...newTemplate,
        includeCharts: true,
        includeSummary: true,
        includeOperatorDetails: true,
        isDefault: false,
      };
      setTemplates([...templates, template]);
      setNewTemplate({ name: "", companyName: "", primaryColor: "#3b82f6", secondaryColor: "#1f2937" });
    }
  };

  const handleDeleteTemplate = (id: number) => {
    setTemplates(templates.filter((t) => t.id !== id));
  };

  const handleSetDefault = (id: number) => {
    setTemplates(
      templates.map((t) => ({
        ...t,
        isDefault: t.id === id,
      }))
    );
  };

  const handleExportTemplate = (template: ReportTemplate) => {
    const json = JSON.stringify(template, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${template.name.toLowerCase().replace(/\s+/g, "-")}.json`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Create New Template</CardTitle>
          <CardDescription>Design custom report templates with your branding</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              placeholder="Template name (e.g., Compliance Report)"
              value={newTemplate.name}
              onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
            />
            <Input
              placeholder="Company name"
              value={newTemplate.companyName}
              onChange={(e) => setNewTemplate({ ...newTemplate, companyName: e.target.value })}
            />
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Primary Color:</label>
              <input
                type="color"
                value={newTemplate.primaryColor}
                onChange={(e) => setNewTemplate({ ...newTemplate, primaryColor: e.target.value })}
                className="w-10 h-10 rounded cursor-pointer"
              />
              <code className="text-xs">{newTemplate.primaryColor}</code>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Secondary Color:</label>
              <input
                type="color"
                value={newTemplate.secondaryColor}
                onChange={(e) => setNewTemplate({ ...newTemplate, secondaryColor: e.target.value })}
                className="w-10 h-10 rounded cursor-pointer"
              />
              <code className="text-xs">{newTemplate.secondaryColor}</code>
            </div>
          </div>
          <Button onClick={handleAddTemplate} className="w-full md:w-auto">
            <Plus className="w-4 h-4 mr-2" />
            Create Template
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Report Templates</CardTitle>
          <CardDescription>{templates.length} template(s) available</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {templates.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No templates created yet</p>
            ) : (
              templates.map((template) => (
                <div
                  key={template.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold">{template.name}</h3>
                      {template.isDefault && <Badge>Default</Badge>}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      {template.companyName && <span>Company: {template.companyName}</span>}
                      <div className="flex items-center gap-2">
                        <span>Colors:</span>
                        <div
                          className="w-6 h-6 rounded border"
                          style={{ backgroundColor: template.primaryColor }}
                          title={template.primaryColor}
                        />
                        <div
                          className="w-6 h-6 rounded border"
                          style={{ backgroundColor: template.secondaryColor }}
                          title={template.secondaryColor}
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 mt-2 text-xs">
                      {template.includeSummary && <Badge variant="outline">Summary</Badge>}
                      {template.includeCharts && <Badge variant="outline">Charts</Badge>}
                      {template.includeOperatorDetails && <Badge variant="outline">Operator Details</Badge>}
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    {!template.isDefault && (
                      <Button variant="outline" size="sm" onClick={() => handleSetDefault(template.id)}>
                        Set Default
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleExportTemplate(template)}
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Export
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteTemplate(template.id)}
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
          <CardTitle>Report Sections</CardTitle>
          <CardDescription>Customize which sections appear in your reports</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { name: "Executive Summary", desc: "High-level metrics and KPIs" },
              { name: "Charts & Visualizations", desc: "Performance graphs and trends" },
              { name: "Operator Details", desc: "Individual operator metrics" },
              { name: "Audit Log", desc: "Recent activity history" },
              { name: "Anomaly Alerts", desc: "Detected metric deviations" },
              { name: "Recommendations", desc: "AI-generated insights" },
            ].map((section, idx) => (
              <label key={idx} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input type="checkbox" defaultChecked className="w-4 h-4" />
                <div>
                  <h4 className="font-semibold text-sm">{section.name}</h4>
                  <p className="text-xs text-gray-600">{section.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
