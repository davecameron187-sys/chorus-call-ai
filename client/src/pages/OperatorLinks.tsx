import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Copy, LogIn, Home } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

const operators = [
  {
    name: "Graham",
    email: "graham@chorusai.demo",
    openId: "operator-graham-001",
    color: "bg-blue-50 border-blue-200",
    icon: "👨‍💼",
  },
  {
    name: "Judith",
    email: "judith@chorusai.demo",
    openId: "operator-judith-001",
    color: "bg-purple-50 border-purple-200",
    icon: "👩‍💼",
  },
  {
    name: "Irene",
    email: "irene@chorusai.demo",
    openId: "operator-irene-001",
    color: "bg-green-50 border-green-200",
    icon: "👩‍💻",
  },
  {
    name: "Denae",
    email: "denae@chorusai.demo",
    openId: "operator-denae-001",
    color: "bg-orange-50 border-orange-200",
    icon: "👨‍💻",
  },
];

export default function OperatorLinks() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyLink = (link: string, name: string) => {
    navigator.clipboard.writeText(link);
    setCopiedId(name);
    toast.success(`Link copied for ${name}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getLoginUrl = (openId: string) => {
    // In a real implementation, this would generate a proper OAuth login link
    // For now, we'll create a demo link that shows how it would work
    const returnPath = "/operator-dashboard";
    const state = btoa(`${window.location.origin}${returnPath}`);
    return `${window.location.origin}/?loginAs=${openId}&returnPath=${returnPath}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-slate-900">Operator Access</h1>
              <p className="text-slate-600 mt-2">Direct login links for each operator</p>
            </div>
            <Button
              variant="outline"
              onClick={() => window.location.href = "/"}
              className="flex items-center gap-2"
            >
              <Home className="w-4 h-4" />
              Home
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {operators.map((operator) => {
            const loginUrl = getLoginUrl(operator.openId);
            const isCopied = copiedId === operator.name;

            return (
              <Card
                key={operator.openId}
                className={`p-8 border-2 ${operator.color} hover:shadow-lg transition-shadow`}
              >
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <div className="text-4xl mb-3">{operator.icon}</div>
                    <h2 className="text-2xl font-bold text-slate-900">{operator.name}</h2>
                    <p className="text-slate-600 text-sm mt-1">{operator.email}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Login Link Display */}
                  <div className="bg-white p-3 rounded border border-slate-200">
                    <p className="text-xs text-slate-600 mb-2">Login Link:</p>
                    <p className="text-xs font-mono text-slate-700 break-all">{loginUrl}</p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleCopyLink(loginUrl, operator.name)}
                      variant="outline"
                      className="flex-1 flex items-center justify-center gap-2"
                    >
                      <Copy className="w-4 h-4" />
                      {isCopied ? "Copied!" : "Copy Link"}
                    </Button>
                    <Button
                      onClick={() => window.location.href = loginUrl}
                      className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700"
                    >
                      <LogIn className="w-4 h-4" />
                      Login
                    </Button>
                  </div>

                  {/* Info Box */}
                  <div className="bg-slate-50 p-3 rounded text-xs text-slate-600">
                    <p className="font-semibold mb-1">Access Details:</p>
                    <ul className="space-y-1">
                      <li>• Name: <span className="font-mono">{operator.name}</span></li>
                      <li>• Email: <span className="font-mono">{operator.email}</span></li>
                      <li>• OpenID: <span className="font-mono">{operator.openId}</span></li>
                    </ul>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Instructions */}
        <Card className="mt-12 p-8 bg-blue-50 border-2 border-blue-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4">How to Use</h3>
          <ol className="space-y-3 text-slate-700">
            <li className="flex gap-3">
              <span className="font-bold text-blue-600 min-w-fit">1.</span>
              <span>Each operator has their own login link above. Share the link with the respective operator.</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-blue-600 min-w-fit">2.</span>
              <span>When an operator clicks their link, they'll be logged into the Operator Dashboard.</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-blue-600 min-w-fit">3.</span>
              <span>All actions performed by each operator are tracked with their name and email for audit purposes.</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-blue-600 min-w-fit">4.</span>
              <span>The public demo remains separate at <code className="bg-white px-2 py-1 rounded text-sm">/dashboard</code></span>
            </li>
          </ol>
        </Card>

        {/* Demo vs Operator Comparison */}
        <Card className="mt-8 p-8 bg-white border-2 border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Demo vs Operator Dashboard</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-slate-200">
                  <th className="text-left py-3 px-4 font-bold text-slate-900">Feature</th>
                  <th className="text-left py-3 px-4 font-bold text-slate-900">Public Demo</th>
                  <th className="text-left py-3 px-4 font-bold text-slate-900">Operator Dashboard</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="py-3 px-4 text-slate-700">URL</td>
                  <td className="py-3 px-4 text-slate-600"><code className="bg-slate-100 px-2 py-1 rounded">/dashboard</code></td>
                  <td className="py-3 px-4 text-slate-600"><code className="bg-slate-100 px-2 py-1 rounded">/operator-dashboard</code></td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-3 px-4 text-slate-700">Authentication</td>
                  <td className="py-3 px-4 text-slate-600">No login required</td>
                  <td className="py-3 px-4 text-slate-600">OAuth login required</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-3 px-4 text-slate-700">User Identity</td>
                  <td className="py-3 px-4 text-slate-600">Anonymous</td>
                  <td className="py-3 px-4 text-slate-600">Individual operator</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-3 px-4 text-slate-700">Audit Trail</td>
                  <td className="py-3 px-4 text-slate-600">Not tracked</td>
                  <td className="py-3 px-4 text-slate-600">Full audit trail</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-slate-700">Purpose</td>
                  <td className="py-3 px-4 text-slate-600">Product demo</td>
                  <td className="py-3 px-4 text-slate-600">Team operations</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
