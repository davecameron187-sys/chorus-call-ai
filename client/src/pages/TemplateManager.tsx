import { useState } from "react";
import { Home, Plus, Trash2, Edit2, Copy, Eye, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function TemplateManager() {
  const [, navigate] = useLocation();
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [showPreview, setShowPreview] = useState(false);

  const templatesQuery = trpc.templates.getAll.useQuery();
  const deleteMutation = trpc.templates.delete.useMutation();
  const duplicateMutation = trpc.templates.duplicate.useMutation();
  const setDefaultMutation = trpc.templates.setAsDefault.useMutation();

  const handleDeleteTemplate = async (templateId: number) => {
    if (confirm("Are you sure you want to delete this template?")) {
      try {
        await deleteMutation.mutateAsync({ templateId });
        templatesQuery.refetch();
      } catch (error) {
        alert("Failed to delete template");
      }
    }
  };

  const handleDuplicateTemplate = async (template: any) => {
    try {
      await duplicateMutation.mutateAsync({
        templateId: template.id,
        newName: `${template.name} (Copy)`,
      });
      templatesQuery.refetch();
      alert("Template duplicated successfully!");
    } catch (error) {
      alert("Failed to duplicate template");
    }
  };

  const handleSetDefault = async (templateId: number) => {
    try {
      await setDefaultMutation.mutateAsync({ templateId });
      templatesQuery.refetch();
      alert("Template set as default!");
    } catch (error) {
      alert("Failed to set template as default");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">📑 Report Templates</h1>
            <p className="text-cyan-200 mt-2">Manage your custom report templates</p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => navigate("/template-builder")}
              className="bg-cyan-600 hover:bg-cyan-700 text-white flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              New Template
            </Button>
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
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templatesQuery.data?.map((template: any) => (
            <Card
              key={template.id}
              className="p-6 bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900 text-lg">{template.name}</h3>
                  {template.description && (
                    <p className="text-sm text-gray-600 mt-1">{template.description}</p>
                  )}
                </div>
                {template.isDefault && (
                  <div className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs font-medium flex items-center gap-1">
                    <Star className="w-3 h-3" />
                    Default
                  </div>
                )}
              </div>

              {/* Branding Preview */}
              <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center gap-3">
                  {template.logoUrl && (
                    <img
                      src={template.logoUrl}
                      alt="Logo"
                      className="w-10 h-10 rounded object-contain"
                    />
                  )}
                  <div className="flex-1">
                    {template.companyName && (
                      <p className="text-sm font-medium text-gray-900">
                        {template.companyName}
                      </p>
                    )}
                    <div className="flex gap-2 mt-2">
                      <div
                        className="w-4 h-4 rounded border border-gray-300"
                        style={{ backgroundColor: template.primaryColor }}
                        title="Primary"
                      />
                      <div
                        className="w-4 h-4 rounded border border-gray-300"
                        style={{ backgroundColor: template.secondaryColor }}
                        title="Secondary"
                      />
                      <div
                        className="w-4 h-4 rounded border border-gray-300"
                        style={{ backgroundColor: template.accentColor }}
                        title="Accent"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Metrics */}
              <div className="mb-4">
                <p className="text-xs font-medium text-gray-600 mb-2">Metrics Included:</p>
                <div className="flex flex-wrap gap-1">
                  {template.includeMetrics.sentiment && (
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                      Sentiment
                    </span>
                  )}
                  {template.includeMetrics.engagement && (
                    <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">
                      Engagement
                    </span>
                  )}
                  {template.includeMetrics.inclusivity && (
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                      Inclusivity
                    </span>
                  )}
                  {template.includeMetrics.speakers && (
                    <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs">
                      Speakers
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4 border-t border-gray-200">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSelectedTemplate(template);
                    setShowPreview(true);
                  }}
                  className="flex-1 flex items-center justify-center gap-1"
                >
                  <Eye className="w-3 h-3" />
                  Preview
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate(`/template-builder?id=${template.id}`)}
                  className="flex-1 flex items-center justify-center gap-1"
                >
                  <Edit2 className="w-3 h-3" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDuplicateTemplate(template)}
                  className="flex-1 flex items-center justify-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  Copy
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDeleteTemplate(template.id)}
                  className="flex-1 flex items-center justify-center gap-1 text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-3 h-3" />
                  Delete
                </Button>
              </div>

              {/* Set as Default */}
              {!template.isDefault && (
                <Button
                  size="sm"
                  onClick={() => handleSetDefault(template.id)}
                  className="w-full mt-2 bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                >
                  <Star className="w-3 h-3 mr-1" />
                  Set as Default
                </Button>
              )}
            </Card>
          ))}
        </div>

        {templatesQuery.data?.length === 0 && (
          <Card className="p-12 bg-white border border-gray-200 shadow-sm text-center">
            <p className="text-gray-600 mb-4">No templates yet. Create your first template!</p>
            <Button
              onClick={() => navigate("/template-builder")}
              className="bg-cyan-600 hover:bg-cyan-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Template
            </Button>
          </Card>
        )}

        {/* Info Panel */}
        <Card className="p-6 bg-blue-50 border border-blue-200 shadow-sm mt-6">
          <h3 className="font-bold text-blue-900 mb-3">📋 How to Use Templates</h3>
          <div className="text-sm text-blue-800 space-y-2">
            <p>
              <strong>1. Create Template:</strong> Design a custom template with your branding and
              selected metrics.
            </p>
            <p>
              <strong>2. Set as Default:</strong> Mark a template as default to use it for all new
              report schedules.
            </p>
            <p>
              <strong>3. Apply to Schedules:</strong> When creating a report schedule, select which
              template to use.
            </p>
            <p>
              <strong>4. Customize:</strong> Edit templates anytime to update branding or metrics.
            </p>
          </div>
        </Card>
      </div>

      {/* Preview Modal */}
      {showPreview && selectedTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl bg-white">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-bold text-lg text-slate-900">Template Preview</h2>
              <Button
                variant="outline"
                onClick={() => setShowPreview(false)}
                className="text-gray-600"
              >
                ✕
              </Button>
            </div>
            <div className="p-6 bg-gray-100 max-h-96 overflow-y-auto">
              <div className="bg-white rounded-lg p-4">
                <h3 className="font-bold text-lg mb-2">{selectedTemplate.name}</h3>
                <p className="text-sm text-gray-600">
                  Company: {selectedTemplate.companyName || "Not set"}
                </p>
                <div className="mt-4 flex gap-2">
                  <div
                    className="w-8 h-8 rounded"
                    style={{ backgroundColor: selectedTemplate.primaryColor }}
                  />
                  <div
                    className="w-8 h-8 rounded"
                    style={{ backgroundColor: selectedTemplate.secondaryColor }}
                  />
                  <div
                    className="w-8 h-8 rounded"
                    style={{ backgroundColor: selectedTemplate.accentColor }}
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowPreview(false)}>
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
