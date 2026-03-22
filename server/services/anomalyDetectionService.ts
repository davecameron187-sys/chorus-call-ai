/**
 * Anomaly detection service for operator metrics
 */

export interface MetricBaseline {
  metricType: string;
  baselineValue: number;
  deviationThreshold: number; // percentage
}

export interface AnomalyDetectionResult {
  isAnomaly: boolean;
  currentValue: number;
  baselineValue: number;
  deviationPercentage: number;
  severity: "low" | "medium" | "high";
  message: string;
}

/**
 * Detect anomalies in operator metrics
 */
export function detectAnomaly(
  currentValue: number,
  baseline: MetricBaseline
): AnomalyDetectionResult {
  const deviationPercentage = calculateDeviation(currentValue, baseline.baselineValue);
  const isAnomaly = Math.abs(deviationPercentage) > baseline.deviationThreshold;

  let severity: "low" | "medium" | "high" = "low";
  if (Math.abs(deviationPercentage) > baseline.deviationThreshold * 2) {
    severity = "high";
  } else if (Math.abs(deviationPercentage) > baseline.deviationThreshold * 1.5) {
    severity = "medium";
  }

  const message = generateAnomalyMessage(
    baseline.metricType,
    currentValue,
    baseline.baselineValue,
    deviationPercentage
  );

  return {
    isAnomaly,
    currentValue,
    baselineValue: baseline.baselineValue,
    deviationPercentage: Math.round(deviationPercentage * 100) / 100,
    severity,
    message,
  };
}

/**
 * Calculate percentage deviation from baseline
 */
function calculateDeviation(current: number, baseline: number): number {
  if (baseline === 0) {
    return current === 0 ? 0 : 100;
  }
  return ((current - baseline) / baseline) * 100;
}

/**
 * Generate human-readable anomaly message
 */
function generateAnomalyMessage(
  metricType: string,
  currentValue: number,
  baselineValue: number,
  deviationPercentage: number
): string {
  const direction = deviationPercentage > 0 ? "increased" : "decreased";
  const absDeviation = Math.abs(deviationPercentage);

  switch (metricType) {
    case "successRate":
      return `Success rate ${direction} by ${absDeviation.toFixed(1)}% (from ${baselineValue.toFixed(1)}% to ${currentValue.toFixed(1)}%)`;

    case "processingTime":
      return `Average processing time ${direction} by ${absDeviation.toFixed(1)}% (from ${baselineValue.toFixed(0)}s to ${currentValue.toFixed(0)}s)`;

    case "uploadCount":
      return `Upload count ${direction} by ${absDeviation.toFixed(1)}% (from ${baselineValue.toFixed(0)} to ${currentValue.toFixed(0)} uploads)`;

    case "errorRate":
      return `Error rate ${direction} by ${absDeviation.toFixed(1)}% (from ${baselineValue.toFixed(1)}% to ${currentValue.toFixed(1)}%)`;

    default:
      return `Metric ${metricType} ${direction} by ${absDeviation.toFixed(1)}%`;
  }
}

/**
 * Batch detect anomalies for multiple metrics
 */
export function detectMultipleAnomalies(
  metrics: Record<string, number>,
  baselines: MetricBaseline[]
): Record<string, AnomalyDetectionResult> {
  const results: Record<string, AnomalyDetectionResult> = {};

  for (const baseline of baselines) {
    const currentValue = metrics[baseline.metricType];
    if (currentValue !== undefined) {
      results[baseline.metricType] = detectAnomaly(currentValue, baseline);
    }
  }

  return results;
}

/**
 * Get severity level based on deviation
 */
export function getSeverityLevel(deviationPercentage: number, threshold: number): "low" | "medium" | "high" {
  const absDeviation = Math.abs(deviationPercentage);

  if (absDeviation > threshold * 2) {
    return "high";
  } else if (absDeviation > threshold * 1.5) {
    return "medium";
  } else {
    return "low";
  }
}

/**
 * Calculate rolling average for baseline
 */
export function calculateRollingAverage(values: number[], windowSize: number = 7): number {
  if (values.length === 0) return 0;

  const window = values.slice(-windowSize);
  const sum = window.reduce((a, b) => a + b, 0);
  return sum / window.length;
}

/**
 * Detect trend in metrics (increasing or decreasing)
 */
export function detectTrend(
  values: number[],
  windowSize: number = 7
): "increasing" | "decreasing" | "stable" {
  if (values.length < windowSize) {
    return "stable";
  }

  const recent = values.slice(-windowSize);
  const older = values.slice(-windowSize * 2, -windowSize);

  if (older.length === 0) {
    return "stable";
  }

  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
  const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;

  const trendDeviation = ((recentAvg - olderAvg) / olderAvg) * 100;

  if (trendDeviation > 5) {
    return "increasing";
  } else if (trendDeviation < -5) {
    return "decreasing";
  } else {
    return "stable";
  }
}
