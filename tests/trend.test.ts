import { describe, it, expect, beforeEach } from 'bun:test';
import { analyzeMoistureTrend, detectAnomalies } from '../src/trend';
import type { MoistureReading, TrendAnalysisResult } from '../src/types';

const now = new Date();

function createReading(hoursAgo: number, percent: number): MoistureReading {
  return {
    moisturePercent: percent as number & { __brand: 'MoisturePercent' },
    timestamp: new Date(now.getTime() - hoursAgo * 3600 * 1000)
  };
}

describe('Moisture Trend Analysis', () => {
  it('identifies increasing trend', () => {
    const readings: MoistureReading[] = [
      createReading(4, 15),
      createReading(3, 16),
      createReading(2, 17),
      createReading(1, 18),
      createReading(0, 19)
    ];

    const result = analyzeMoistureTrend(readings);
    expect(result.slope).toBeCloseTo(1, 1);
    expect(result.trendDirection).toBe('increasing');
    expect(result.anomalies).toHaveLength(0);
  });

  it('detects decreasing trend with anomaly', () => {
    const readings: MoistureReading[] = [
      createReading(5, 22),
      createReading(4, 21),
      createReading(3, 20),
      createReading(2, 19),
      createReading(1, 18),
      createReading(0, 25) // Anomaly
    ];

    const result = analyzeMoistureTrend(readings, 1.5);
    expect(result.trendDirection).toBe('decreasing');
    expect(result.anomalies).toHaveLength(1);
    expect(result.anomalies[0].moisturePercent).toBe(25);
  });

  it('handles stable trend', () => {
    const readings: MoistureReading[] = [
      createReading(4, 15.1),
      createReading(3, 15.0),
      createReading(2, 15.2),
      createReading(1, 15.1),
      createReading(0, 15.0)
    ];

    const result = analyzeMoistureTrend(readings);
    expect(Math.abs(result.slope)).toBeLessThan(0.05);
    expect(result.trendDirection).toBe('stable');
  });

  it('throws error with insufficient data', () => {
    expect(() => analyzeMoistureTrend([createReading(1, 15)])).toThrow(
      'At least 2 readings required'
    );
  });

  it('detects window-based anomalies', () => {
    const readings: MoistureReading[] = [
      ...Array(5).fill(0).map((_, i) => createReading(5 - i, 15)),
      createReading(0, 25)
    ];

    const anomalies = detectAnomalies(readings);
    expect(anomalies).toHaveLength(1);
    expect(anomalies[0].moisturePercent).toBe(25);
  });
});
