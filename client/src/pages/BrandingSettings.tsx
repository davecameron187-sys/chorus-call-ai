import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Home, Save, Upload, Eye } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function BrandingSettings() {
  const [, navigate] = useLocation();
  const [companyName, setCompanyName] = useState("ChorusCall.ai");
  const [primaryColor, setPrimaryColor] = useState("#667eea");
  const [secondaryColor, setSecondaryColor] = useState("#764ba2");
  const [emailFooter, setEmailFooter] = useState("© 2026 ChorusCall.ai. All rights reserved.");
  const [emailSignature, setEmailSignature] = useState("The ChorusCall.ai Team");
  const [showPreview, setShowPreview] = useState(false);

  const updateBrandingMutation = trpc.branding.updateConfig.useMutation();

  const handleSave = async () => {
    try {
      await updateBrandingMutation.mutateAsync({
        companyName,
        primaryColor,
        secondaryColor,
        emailFooter,
        emailSignature,
      });
      alert("Branding settings saved successfully!");
    } catch (error) {
      alert("Failed to save branding settings");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Branding Settings</h1>
            <p className="text-cyan-200 mt-2">Customize email templates and notifications</p>
          </div>
          <Button variant="outline" onClick={() => navigate("/dashboard")} className="text-white border-white hover:bg-white hover:text-slate-900">
            <Home className="w-4 h-4 mr-2" />
            Dashboard
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Settings Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Company Info */}
            <Card className="p-6 bg-white border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Company Information</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
                  <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Your company name" className="w-full" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Company Logo</label>
                  <div className="flex items-center gap-4">
                    <Button variant="outline" className="flex items-center gap-2">
                      <Upload className="w-4 h-4" />
                      Upload Logo
                    </Button>
                    <span className="text-sm text-gray-600">PNG or JPG, max 2MB</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Colors */}
            <Card className="p-6 bg-white border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Email Colors</h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Primary Color</label>
                  <div className="flex items-center gap-3">
                    <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-12 h-12 rounded cursor-pointer" />
                    <Input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="flex-1" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Secondary Color</label>
                  <div className="flex items-center gap-3">
                    <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="w-12 h-12 rounded cursor-pointer" />
                    <Input value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="flex-1" />
                  </div>
                </div>
              </div>
            </Card>

            {/* Email Footer */}
            <Card className="p-6 bg-white border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Email Footer</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Footer Text</label>
                  <textarea
                    value={emailFooter}
                    onChange={(e) => setEmailFooter(e.target.value)}
                    placeholder="Footer text for emails"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={2}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Signature</label>
                  <Input value={emailSignature} onChange={(e) => setEmailSignature(e.target.value)} placeholder="Email signature" className="w-full" />
                </div>
              </div>
            </Card>

            {/* Save Button */}
            <div className="flex gap-3">
              <Button onClick={handleSave} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white">
                <Save className="w-4 h-4" />
                Save Branding Settings
              </Button>
              <Button onClick={() => setShowPreview(!showPreview)} variant="outline" className="flex items-center gap-2">
                <Eye className="w-4 h-4" />
                {showPreview ? "Hide" : "Preview"} Email
              </Button>
            </div>
          </div>

          {/* Preview */}
          {showPreview && (
            <div className="lg:col-span-1">
              <Card className="p-6 bg-white border border-gray-200 shadow-sm">
                <h2 className="text-xl font-bold text-slate-900 mb-4">Email Preview</h2>

                <div className="border border-gray-300 rounded-lg overflow-hidden">
                  <div style={{ background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)` }} className="text-white p-6">
                    <h3 className="text-xl font-bold">{companyName}</h3>
                  </div>

                  <div className="p-4 bg-gray-50">
                    <p className="text-sm text-gray-700 mb-4">✅ Recording analysis complete</p>

                    <div className="bg-white p-3 rounded border border-gray-200 mb-4">
                      <p className="text-xs text-gray-600 mb-2">Analysis Results</p>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div>
                          <p className="text-xs text-gray-600">Sentiment</p>
                          <p className="text-sm font-bold text-blue-600">85.5%</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Engagement</p>
                          <p className="text-sm font-bold text-purple-600">72.3%</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Inclusivity</p>
                          <p className="text-sm font-bold text-blue-600">91.2%</p>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-gray-200 pt-4 mt-4">
                      <p className="text-xs text-gray-600">{emailFooter}</p>
                      <p className="text-xs text-gray-600 mt-2">{emailSignature}</p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
