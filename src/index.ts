/**
 * Hay moisture calculator - Public API
 * 
 * Calculate moisture content from probe readings or weight-based tests.
 * Assess fire risk and get safe baling recommendations.
 */

// Type definitions
export type {
  MoisturePercent,
  ProbeReading,
  WeightReading,
  MoistureResult,
  StorageRecommendation,
  SafeBalingThreshold,
  TemperatureAdjustmentOptions,
  MoistureReading,
  TrendAnalysisResult,
} from "./types.js";

// Enums
export { HayType, FireRiskLevel } from "./types.js";

// Calculation functions
export {
  calculateFromWeight,
  calculateFromProbe,
  analyzeMoisture,
} from "./calculator.js";

// Utility functions
export {
  getBalingThreshold,
  assessFireRisk,
  getStorageRecommendation,
} from "./utils.js";

// Trend analysis
export { analyzeMoistureTrend, detectAnomalies } from "./trend.js";
