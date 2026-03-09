// Branded type for moisture percentage to prevent accidental
// mixing with other percentage values (temperature, dry matter, etc).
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

/** Individual moisture measurement with context */
export interface MoistureReading {
  /** Measured moisture percentage */
  moisturePercent: MoisturePercent;
  /** Timestamp of measurement */
  timestamp: Date;
  /** Optional geographic coordinates */
  location?: {
    latitude: number;
    longitude: number;
  };
  /** Associated bale ID for tracking */
  baleId?: string;
}

/** Trend analysis results */
export interface TrendAnalysisResult {
  /** Slope of moisture change (% per hour) */
  slope: number;
  /** Direction of trend */
  trendDirection: 'increasing' | 'decreasing' | 'stable';
  /** Rate of change normalized per hour */
  ratePerHour: number;
  /** R-squared value of regression fit */
  rSquared: number;
  /** Statistically anomalous readings */
  anomalies: MoistureReading[];
}

// Existing interfaces remain unchanged...
