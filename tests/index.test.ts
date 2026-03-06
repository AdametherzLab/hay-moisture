import { describe, it, expect } from "bun:test";
import {
  calculateFromWeight,
  calculateFromProbe,
  assessFireRisk,
  getBalingThreshold,
  getStorageRecommendation,
  HayType,
  FireRiskLevel,
  type MoisturePercent,
  type WeightReading,
  type ProbeReading,
} from "../src/index.ts";

describe("hay-moisture public API", () => {
  it("calculates moisture from weight using wet-basis formula", () => {
    const reading: WeightReading = {
      wetWeightGrams: 100,
      dryWeightGrams: 85,
      method: "oven",
    };

    const result = calculateFromWeight(reading);

    expect(result.moisturePercent).toBeCloseTo(15, 1);
  });

  it("calculates moisture from probe with temperature adjustment", () => {
    const reading: ProbeReading = {
      resistance: 500,
      temperatureC: 25,
      hayType: HayType.Grass,
      depthCm: 30,
    };

    const result = calculateFromProbe(reading);

    expect(result.moisturePercent).toBeGreaterThan(0);
    expect(result.temperatureAdjusted).toBe(true);
  });

  it("assesses fire risk at boundary moisture levels", () => {
    expect(assessFireRisk(5 as MoisturePercent)).toBe(FireRiskLevel.Critical);
    expect(assessFireRisk(15 as MoisturePercent)).toBe(FireRiskLevel.High);
    expect(assessFireRisk(22 as MoisturePercent)).toBe(FireRiskLevel.Caution);
    expect(assessFireRisk(30 as MoisturePercent)).toBe(FireRiskLevel.Safe);
  });

  it("returns safe baling thresholds for legume hay", () => {
    const threshold = getBalingThreshold(HayType.Legume);

    expect(threshold.maxSafePercent).toBe(15);
    expect(threshold.hayType).toBe(HayType.Legume);
  });

  it("throws RangeError for zero dry weight in weight-based calculation", () => {
    const invalidReading: WeightReading = {
      wetWeightGrams: 100,
      dryWeightGrams: 0,
      method: "oven",
    };

    expect(() => calculateFromWeight(invalidReading)).toThrow(RangeError);
  });
});