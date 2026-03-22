import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, TrendingDown, TrendingUp, Activity } from "lucide-react";

interface AnomalyAlert {
  id: number;
  operator: string;
  metric: string;
  currentValue: number;
  baselineValue: number;
  deviation: number;
  severity: "low" | "medium" | "high";
  timestamp: string;
  isResolved: boolean;
}

export function AnomalyDetectionDashboard() {
  const [anomalies, setAnomalies] = useState<AnomalyAlert[]>([
    {
      id: 1,
      operator: "Graham",
      metric: "Success Rate",
      currentValue: 92.5,
      baselineValue: 98.5,
      deviation: -6,
      severity: "high",
      timestamp: "2 hours ago",
      isResolved: false,
    },
    {
      id: 2,
      operator: "Judith",
      metric: "Processing Time",
      currentValue: 65,
      baselineValue: 45,
      deviation: 44.4,
      severity: "medium",
      timestamp: "1 hour ago",
      isResolved: false,
    },
    {
      id: 3,
      operator: "Irene",
      metric: "Upload Count",
      currentValue: 156,
      baselineValue: 120,
      deviation: 30,
      severity: "low",
      timestamp: "30 minutes ago",
      isResolved: false,
    },
  ]);

  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "bg-red-50 border-red-200";
      case "medium":
        return "bg-yellow-50 border-yellow-200";
      case "low":
        return "bg-blue-50 border-blue-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  const getSeverityBadgeColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "destructive";
      case "medium":
        return "secondary";
      case "low":
        return "outline";
      default:
        return "outline";
    }
  };

  const handleResolveAnomaly = (id: number) => {
    setAnomalies(
      anomalies.map((a) =>
        a.id === id ? { ...a, isResolved: true } : a
      )
    );
  };

  const unresolvedCount = anomalies.filter((a) => !a.isResolved).length;
  const highSeverityCount = anomalies.filter((a) => a.severity === "high" && !a.isResolved).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Active Anomalies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{unresolvedCount}</div>
            <p className="text-xs text-gray-600 mt-1">Unresolved alerts</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">High Severity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{highSeverityCount}</div>
            <p className="text-xs text-gray-600 mt-1">Require immediate action</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Detection Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">98.2%</div>
            <p className="text-xs text-gray-600 mt-1">Anomalies detected</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Anomaly Alerts</CardTitle>
          <CardDescription>Metric deviations from baseline thresholds</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {anomalies.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No anomalies detected</p>
            ) : (
              anomalies.map((anomaly) => (
                <div
                  key={anomaly.id}
                  className={`p-4 border rounded-lg ${getSeverityColor(anomaly.severity)} ${
                    anomaly.isResolved ? "opacity-50" : ""
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertCircle className="w-5 h-5" />
                        <h3 className="font-semibold">{anomaly.operator}</h3>
                        <Badge variant={getSeverityBadgeColor(anomaly.severity) as any}>
                          {anomaly.severity.toUpperCase()}
                        </Badge>
                        {anomaly.isResolved && <Badge variant="outline">✓ Resolved</Badge>}
                      </div>
                      <p className="text-sm text-gray-700 mb-2">{anomaly.metric}</p>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Current:</span>
                          <p className="font-mono font-semibold">{anomaly.currentValue}</p>
                        </div>
                        <div>
                          <span className="text-gray-600">Baseline:</span>
                          <p className="font-mono font-semibold">{anomaly.baselineValue}</p>
                        </div>
                        <div>
                          <span className="text-gray-600">Deviation:</span>
                          <p className="font-mono font-semibold flex items-center gap-1">
                            {anomaly.deviation > 0 ? (
                              <TrendingUp className="w-4 h-4 text-red-600" />
                            ) : (
                              <TrendingDown className="w-4 h-4 text-green-600" />
                            )}
                            {Math.abs(anomaly.deviation)}%
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">{anomaly.timestamp}</p>
                    </div>
                    {!anomaly.isResolved && (
                      <button
                        onClick={() => handleResolveAnomaly(anomaly.id)}
                        className="ml-4 px-3 py-1 bg-white border border-gray-300 rounded text-sm font-medium hover:bg-gray-50"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Anomaly Thresholds</CardTitle>
          <CardDescription>Configure baseline values and deviation thresholds</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { metric: "Success Rate", baseline: "98.5%", threshold: "5%" },
              { metric: "Processing Time", baseline: "45s", threshold: "20%" },
              { metric: "Upload Count", baseline: "120/day", threshold: "30%" },
              { metric: "Error Rate", baseline: "1.5%", threshold: "3%" },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <div className="flex items-center gap-3">
                  <Activity className="w-5 h-5 text-gray-400" />
                  <div>
                    <h4 className="font-semibold text-sm">{item.metric}</h4>
                    <p className="text-xs text-gray-600">Baseline: {item.baseline}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">Threshold: {item.threshold}</p>
                  <button className="text-xs text-blue-600 hover:underline mt-1">Edit</button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
