import { differenceInHours, parseISO } from 'date-fns';
import type { MoistureReading, TrendAnalysisResult, MoisturePercent } from './types';

/**
 * Analyzes moisture trend over time using linear regression
 * @param readings Array of moisture measurements with timestamps
 * @param anomalyThreshold Standard deviations from trend to flag (default: 2)
 */
export function analyzeMoistureTrend(readings: MoistureReading[], anomalyThreshold = 2): TrendAnalysisResult {
  if (readings.length < 2) throw new Error('At least 2 readings required for trend analysis');

  const sortedReadings = [...readings].sort(
    (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
  );

  // Convert timestamps to hours since first reading
  const baseTime = sortedReadings[0].timestamp.getTime();
  const dataPoints = sortedReadings.map(reading => ({
    x: (reading.timestamp.getTime() - baseTime) / (1000 * 60 * 60), // hours
    y: reading.moisturePercent,
    raw: reading
  }));

  // Calculate linear regression
  const n = dataPoints.length;
  const sumX = dataPoints.reduce((sum, p) => sum + p.x, 0);
  const sumY = dataPoints.reduce((sum, p) => sum + p.y, 0);
  const sumXY = dataPoints.reduce((sum, p) => sum + p.x * p.y, 0);
  const sumX2 = dataPoints.reduce((sum, p) => sum + p.x ** 2, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX ** 2);
  const intercept = (sumY - slope * sumX) / n;

  // Calculate R-squared
  const yMean = sumY / n;
  const ssTot = dataPoints.reduce((sum, p) => sum + (p.y - yMean) ** 2, 0);
  const ssRes = dataPoints.reduce(
    (sum, p) => sum + (p.y - (slope * p.x + intercept)) ** 2,
    0
  );
  const rSquared = 1 - ssRes / ssTot;

  // Detect anomalies
  const residuals = dataPoints.map(p => p.y - (slope * p.x + intercept));
  const residualStd = Math.sqrt(residuals.reduce((sum, r) => sum + r ** 2, 0) / (n - 2));
  const anomalies = dataPoints
    .filter((p, i) => Math.abs(residuals[i]) > anomalyThreshold * residualStd)
    .map(p => p.raw);

  return {
    slope,
    trendDirection: Math.abs(slope) < 0.01 ? 'stable' : slope > 0 ? 'increasing' : 'decreasing',
    ratePerHour: slope,
    rSquared,
    anomalies
  };
}

/**
 * Detects anomalous moisture readings in a time series
 * @param readings Chronologically ordered moisture measurements
 * @param windowSize Number of previous readings to consider for normalization
 */
export function detectAnomalies(readings: MoistureReading[], windowSize = 5): MoistureReading[] {
  if (readings.length <= windowSize) return [];

  const anomalies: MoistureReading[] = [];

  for (let i = windowSize; i < readings.length; i++) {
    const window = readings.slice(i - windowSize, i);
    const values = window.map(r => r.moisturePercent);
    const mean = values.reduce((a, b) => a + b, 0) / windowSize;
    const stdDev = Math.sqrt(
      values.map(x => (x - mean) ** 2).reduce((a, b) => a + b, 0) / windowSize
    );

    const current = readings[i].moisturePercent;
    if (Math.abs(current - mean) > 2 * stdDev) {
      anomalies.push(readings[i]);
    }
  }

  return anomalies;
}
