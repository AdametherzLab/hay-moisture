import { HayType, FireRiskLevel } from "./types.js";
import type { MoisturePercent, SafeBalingThreshold, StorageRecommendation } from "./types.js";

/**
 * Calculate safe baling threshold parameters for specific hay type and environmental conditions.
 *
 * Scientific basis: Legumes require lower moisture thresholds (15%) than grasses (18%) due to
 * higher protein content and denser stem structure. Large square bales generate more internal
 * heat than small squares, requiring 1% lower moisture thresholds.
 *
 * @param hayType - Forage species classification (grass, legume, or mixed)
 * @param currentMoisture - Present moisture percentage to evaluate against threshold
 * @param baleType - Physical bale format affecting heat dissipation
 * @param ambientTemperatureC - Current air temperature in Celsius (standard reference 20°C)
 * @returns Complete threshold assessment with safety margins and storage eligibility
 * @throws {RangeError} If moisture outside 0-100% or temperature outside -20 to 50°C
 * @example
 * const threshold = getBalingThreshold(
 *   HayType.Legume,
 *   14.2 as MoisturePercent,
 *   "large-square",
 *   28
 * );
 * if (!threshold.isSafe) console.warn(`Over limit by ${threshold.safetyMarginPercent}%`);
 */
export function getBalingThreshold(
  hayType: HayType,
  currentMoisture: MoisturePercent,
  baleType: "small-square" | "large-square" | "round",
  ambientTemperatureC: number
): SafeBalingThreshold {
  if (currentMoisture < 0 || currentMoisture > 100) {
    throw new RangeError("Moisture percentage must be between 0 and 100");
  }
  if (ambientTemperatureC < -20 || ambientTemperatureC > 50) {
    throw new RangeError("Ambient temperature must be between -20°C and 50°C");
  }

  const baseThresholds: Record<HayType, number> = {
    [HayType.Grass]: 18.0,
    [HayType.Legume]: 15.0,
    [HayType.Mixed]: 16.5,
  } as const satisfies Record<HayType, number>;

  const baleAdjustments: Record<typeof baleType, number> = {
    "small-square": 0,
    "large-square": -1.0,
    "round": -0.5,
  } as const satisfies Record<typeof baleType, number>;

  const tempAdjustment = ambientTemperatureC > 20
    ? (ambientTemperatureC - 20) * -0.1
    : 0;

  const maxSafeMoisture = Math.max(
    10,
    baseThresholds[hayType] + baleAdjustments[baleType] + tempAdjustment
  ) as MoisturePercent;

  return {
    maxSafeMoisture,
    hayType,
    baleType,
    ambientTemperatureC,
    isSafe: currentMoisture <= maxSafeMoisture,
    safetyMarginPercent: maxSafeMoisture - currentMoisture,
  } satisfies SafeBalingThreshold;
}

/**
 * Assess spontaneous combustion fire risk based on moisture content.
 *
 * Risk follows microbial thermogenesis curves: damp hay (20-25%) supports
 * thermophilic bacteria generating heat up to 70°C. Very wet hay (>30%)
 * initially suppresses combustion but creates anaerobic spoilage conditions.
 *
 * @param moisturePercent - Current hay moisture percentage (wet basis)
 * @returns Fire risk classification from None to Critical
 * @throws {RangeError} If moisture outside valid 0-100% range
 * @example
 * const risk = assessFireRisk(22.5 as MoisturePercent);
 * if (risk === FireRiskLevel.High) {
 *   console.warn("Implement daily temperature monitoring protocol");
 * }
 */
export function assessFireRisk(moisturePercent: MoisturePercent): FireRiskLevel {