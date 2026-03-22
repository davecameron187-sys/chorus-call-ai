import { useState } from "react";
import { Home, Plus, Trash2, Eye, Save, Copy, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function TemplateBuilder() {
  const [, navigate] = useLocation();
  const [templateName, setTemplateName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#0891b2");
  const [secondaryColor, setSecondaryColor] = useState("#06b6d4");
  const [accentColor, setAccentColor] = useState("#00d9ff");
  const [logoUrl, setLogoUrl] = useState("");

  const [includeMetrics, setIncludeMetrics] = useState({
    sentiment: true,
    engagement: true,
    inclusivity: true,
    speakers: true,
    trends: true,
    recommendations: true,
  });

  const [sections, setSections] = useState<any[]>([]);
  const [previewHtml, setPreviewHtml] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  const defaultSectionsQuery = trpc.templates.getDefaultSections.useQuery();
  const generatePreviewMutation = trpc.templates.generatePreview.useMutation();
  const createTemplateMutation = trpc.templates.create.useMutation();

  // Initialize sections on first load
  if (sections.length === 0 && defaultSectionsQuery.data) {
    setSections(defaultSectionsQuery.data);
  }

  const handleGeneratePreview = async () => {
    try {
      const result = await generatePreviewMutation.mutateAsync({
        name: templateName || "Sample Report",
        companyName,
        logoUrl,
        primaryColor,
        secondaryColor,
        accentColor,
        includeMetrics,
        sections,
      });

      setPreviewHtml(result.previewHtml);
      setShowPreview(true);
    } catch (error) {
      alert("Failed to generate preview");
    }
  };

  const handleSaveTemplate = async () => {
    if (!templateName.trim()) {
      alert("Please enter a template name");
      return;
    }

    try {
      await createTemplateMutation.mutateAsync({
        name: templateName,
        companyName,
        logoUrl,
        primaryColor,
        secondaryColor,
        accentColor,
        includeMetrics,
        sections,
      });

      alert("Template saved successfully!");
      navigate("/templates");
    } catch (error) {
      alert("Failed to save template");
    }
  };

  const toggleSection = (sectionId: string) => {
    setSections(
      sections.map((s) =>
        s.id === sectionId ? { ...s, visible: !s.visible } : s
      )
    );
  };

  const moveSection = (sectionId: string, direction: "up" | "down") => {
    const index = sections.findIndex((s) => s.id === sectionId);
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === sections.length - 1)
    ) {
      return;
    }

    const newSections = [...sections];
    const newIndex = direction === "up" ? index - 1 : index + 1;
    [newSections[index], newSections[newIndex]] = [
      newSections[newIndex],
      newSections[index],
    ];

    newSections.forEach((s, i) => {
      s.order = i + 1;
    });

    setSections(newSections);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">🎨 Template Builder</h1>
            <p className="text-cyan-200 mt-2">Create custom report templates with your branding</p>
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
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Template Configuration */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <Card className="p-6 bg-white border border-gray-200 shadow-sm">
              <h2 className="font-bold text-lg text-slate-900 mb-4">📋 Template Info</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Template Name *
                  </label>
                  <Input
                    value={templateName}
                    onChange={(e) => setTemplateName(e.target.value)}
                    placeholder="e.g., Executive Weekly Report"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Name
                  </label>
                  <Input
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Your company name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Logo URL
                  </label>
                  <Input
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="https://example.com/logo.png"
                  />
                </div>
              </div>
            </Card>

            {/* Branding */}
            <Card className="p-6 bg-white border border-gray-200 shadow-sm">
              <h2 className="font-bold text-lg text-slate-900 mb-4">🎨 Branding Colors</h2>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Primary Color
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
                    />
                    <Input
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      placeholder="#0891b2"
                      className="flex-1"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Secondary Color
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
                    />
                    <Input
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      placeholder="#06b6d4"
                      className="flex-1"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Accent Color
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
                    />
                    <Input
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      placeholder="#00d9ff"
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>
            </Card>

            {/* Metrics Selection */}
            <Card className="p-6 bg-white border border-gray-200 shadow-sm">
              <h2 className="font-bold text-lg text-slate-900 mb-4">📊 Include Metrics</h2>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { key: "sentiment", label: "Sentiment Analysis" },
                  { key: "engagement", label: "Engagement Metrics" },
                  { key: "inclusivity", label: "Inclusivity Scores" },
                  { key: "speakers", label: "Speaker Analytics" },
                  { key: "trends", label: "Trend Analysis" },
                  { key: "recommendations", label: "AI Recommendations" },
                ].map(({ key, label }) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeMetrics[key as keyof typeof includeMetrics]}
                      onChange={(e) =>
                        setIncludeMetrics({
                          ...includeMetrics,
                          [key]: e.target.checked,
                        })
                      }
                      className="w-4 h-4 rounded border-gray-300"
                    />
                    <span className="text-sm text-gray-700">{label}</span>
                  </label>
                ))}
              </div>
            </Card>

            {/* Sections */}
            <Card className="p-6 bg-white border border-gray-200 shadow-sm">
              <h2 className="font-bold text-lg text-slate-900 mb-4">📑 Report Sections</h2>

              <div className="space-y-2">
                {sections.map((section, index) => (
                  <div
                    key={section.id}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <input
                      type="checkbox"
                      checked={section.visible}
                      onChange={() => toggleSection(section.id)}
                      className="w-4 h-4 rounded"
                    />
                    <span className="flex-1 text-sm font-medium text-gray-900">
                      {section.title}
                    </span>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => moveSection(section.id, "up")}
                        disabled={index === 0}
                        className="text-xs"
                      >
                        ↑
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => moveSection(section.id, "down")}
                        disabled={index === sections.length - 1}
                        className="text-xs"
                      >
                        ↓
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                onClick={handleGeneratePreview}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2"
              >
                <Eye className="w-4 h-4" />
                Preview Template
              </Button>
              <Button
                onClick={handleSaveTemplate}
                className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                Save Template
              </Button>
            </div>
          </div>

          {/* Right: Preview */}
          <div>
            <Card className="p-6 bg-white border border-gray-200 shadow-sm sticky top-6">
              <h2 className="font-bold text-lg text-slate-900 mb-4">👁️ Preview</h2>

              {showPreview && previewHtml ? (
                <div className="bg-gray-100 rounded-lg overflow-hidden border border-gray-300">
                  <iframe
                    srcDoc={previewHtml}
                    className="w-full h-96 border-none"
                    title="Template Preview"
                  />
                </div>
              ) : (
                <div className="bg-gray-100 rounded-lg h-96 flex items-center justify-center text-gray-500 text-sm">
                  Click "Preview Template" to see how your report will look
                </div>
              )}

              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-bold text-blue-900 text-sm mb-2">💡 Tips</h3>
                <ul className="text-xs text-blue-800 space-y-1">
                  <li>• Customize colors to match your brand</li>
                  <li>• Drag sections to reorder them</li>
                  <li>• Uncheck metrics you don't need</li>
                  <li>• Add your company logo for branding</li>
                </ul>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
