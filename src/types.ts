// REMOVED external import: import type { } from "node";

/**
 * Branded type for moisture percentage to prevent accidental
 * mixing with other percentage values (temperature, dry matter, etc).
 */
export type MoisturePercent = number & { readonly __brand: "MoisturePercent" };

/** Agricultural hay varieties with distinct moisture characteristics. */
export enum HayType {
  /** Pure grass hay (timothy, bermuda, fescue, orchard grass). Lower density, dries faster. */
  Grass = "grass",
  /** Pure legume hay (alfalfa, clover, vetch). Higher protein, denser, retains moisture longer. */
  Legume = "legume",
  /** Mixed grass-legume stands. Intermediate drying characteristics. */
  Mixed = "mixed",
}

/** Fire risk classification based on moisture content and temperature conditions. */
export enum FireRiskLevel {
  /** Moisture below 12%, stable storage conditions. Negligible combustion risk. */
  None = "none",
  /** Moisture 12-16%, normal monitoring adequate. */
  Low = "low",
  /** Moisture 16-20% or elevated temperatures. Increased monitoring required. */
  Moderate = "moderate",
  /** Moisture 20-25% with temperature rise. Spontaneous combustion possible. */
  High = "high",
  /** Moisture >25% or stack temperatures >60°C. Immediate action required to prevent fire. */
  Critical = "critical",
}

/** Electronic resistance probe measurement for hay moisture. */
export interface ProbeReading {
  /** Electrical resistance in ohms (typically 100-1000Ω for hay). Higher values indicate drier material. */
  readonly resistance: number;
  /** Temperature at probe depth in degrees Celsius. Affects resistance accuracy. */
  readonly temperatureC: number;
  /** Hay variety being tested (determines calibration curve). */
  readonly hayType: HayType;
  /** Probe insertion depth in centimeters (affects compaction and reading accuracy). */
  readonly depthCm: number;
  /** Calibration adjustment for probe age or manufacturer variance (±5% typical). */
  readonly calibrationOffset?: number;
  /** Timestamp when reading was taken. Defaults to current time if not provided. */
  readonly timestamp?: Date;
}

/** Gravimetric moisture determination (oven-dry or microwave method). */
export interface WeightReading {
  /** Pre-drying sample weight in grams. Must be > dryWeightGrams. */
  readonly wetWeightGrams: number;
  /** Post-drying constant weight in grams (completely dehydrated). */
  readonly dryWeightGrams: number;
  /** Testing methodology used for drying protocol. */
  readonly method: "oven" | "microwave" | "koster";
  /** Ambient temperature during weighing in Celsius (affects scale accuracy). */
  readonly ambientTemperatureC?: number;
  /** Unique identifier for sample tracking. */
  readonly sampleId?: string;
}

/** Comprehensive result from moisture analysis including safety assessments. */
export interface MoistureResult {
  /** Calculated moisture content as percentage of wet weight (wet basis). Safe storage <18%. */
  readonly moisturePercent: MoisturePercent;
  /** Dry matter percentage (100 - moisturePercent). Nutritional content reference. */
  readonly dryMatterPercent: number;
  /** Input method used for calculation (determines accuracy confidence). */
  readonly calculationMethod: "probe" | "weight";
  /** Assessed spontaneous combustion risk based on moisture and temperature. */
  readonly fireRisk: FireRiskLevel;
  /** Whether current moisture is within safe baling thresholds for the hay type. */
  readonly isSafeForBaling: boolean;
  /** UTC timestamp when calculation was performed. */
  readonly calculatedAt: Date;
  /** Specific handling instructions based on moisture level and hay type. */
  readonly recommendations: readonly StorageRecommendation[];
}

/** Actionable storage or handling advice derived from moisture analysis. */
export interface StorageRecommendation {
  /** Specific action to take (e.g., "Bale immediately", "Turn windrows", "Do not store in barn"). */
  readonly action: string;
  /** Time sensitivity of the recommended action. */
  readonly urgency: "immediate" | "within-24h" | "routine" | "caution";
  /** Technical explanation of the recommendation referencing moisture physics or fire risk. */
  readonly reason: string;
  /** Target moisture percentage if drying action is recommended. */
  readonly targetMoisturePercent?: number;
}

/** Safety parameters for mechanical baling operations. */
export interface SafeBalingThreshold {
  /** Maximum recommended moisture percentage for safe baling without spoilage or fire risk. */
  readonly maxSafeMoisture: MoisturePercent;
  /** Hay type this threshold applies to (legumes require lower moisture than grasses). */
  readonly hayType: HayType;
  /** Bale density format affecting internal heat generation potential. */
  readonly baleType: "small-square" | "large-square" | "round";
  /** Ambient operating temperature in Celsius (higher temps require lower moisture). */
  readonly ambientTemperatureC: number;
  /** Whether the tested moisture is at or below the safe threshold. */
  readonly isSafe: boolean;
  /** Distance from threshold in percentage points (positive = safe margin, negative = over limit). */
  readonly safetyMarginPercent: number;
}

/** Temperature compensation parameters for probe and calculation accuracy. */
export interface TemperatureAdjustmentOptions {
  /** Current ambient air temperature in Celsius. Standard reference is 20°C. */
  readonly ambientTemperatureC: number;
  /** Internal hay stack temperature if monitoring stored hay, null for field measurements. */
  readonly stackTemperatureC: number | null;
  /** Enable high-temperature correction algorithms for probe resistance calculations. */
  readonly applyHeatCompensation: boolean;
  /** Reference calibration temperature (default 20°C). Probes calibrated at specific temperatures. */
  readonly referenceTemperatureC?: number;
  /** Altitude in meters above sea level (affects evaporation rates and drying indices). */
  readonly altitudeMeters?: number;
}