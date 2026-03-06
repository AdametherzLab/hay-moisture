[![CI](https://github.com/AdametherzLab/hay-moisture/actions/workflows/ci.yml/badge.svg)](https://github.com/AdametherzLab/hay-moisture/actions) [![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)](https://www.typescriptlang.org/) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

# 🌾 hay-moisture

## Features

- ✅ Calculate moisture from weight-based (oven) or electronic probe readings
- ✅ Temperature-adjusted calculations for probe-based field measurements
- ✅ Fire risk assessment based on microbial thermogenesis curves
- ✅ Safe baling thresholds for grasses, legumes, and mixed hay
- ✅ Storage recommendations with urgency levels and agronomic guidance

## Installation

```bash
npm install @adametherzlab/hay-moisture
# or
bun add @adametherzlab/hay-moisture
```

## Quick Start

```typescript
// REMOVED external import: import { calculateFromWeight, assessFireRisk, HayType } from '@adametherzlab/hay-moisture';

const result = calculateFromWeight({
  wetWeightGrams: 100,
  dryWeightGrams: 85,
  method: 'oven'
});

console.log(`Moisture: ${result.moisturePercent}%`);
console.log(`Fire risk: ${assessFireRisk(result.moisturePercent)}`);
```

## API Reference

### Types

| Type | Description |
|------|-------------|
| `MoisturePercent` | Branded number (0-100) representing moisture content |
| `HayType` | Enum: `Grass`, `Legume`, `Mixed` |
| `FireRiskLevel` | Enum: `None`, `Low`, `Moderate`, `High`, `Critical` |
| `WeightReading` | `{ wetWeightGrams: number; dryWeightGrams: number; method: string }` |
| `ProbeReading` | `{ resistance: number; temperatureC: number; hayType: HayType; depthCm: number }` |
| `MoistureResult` | `{ moisturePercent: MoisturePercent; method: string; confidence: number }` |
| `SafeBalingThreshold` | `{ maxSafeMoisture: MoisturePercent; isSafe: boolean; safetyMarginPercent: number }` |
| `StorageRecommendation` | `{ action: string; urgency: 'immediate' \| 'soon' \| 'routine'; reason: string }` |

### Functions

#### `calculateFromWeight(reading: WeightReading): MoistureResult`
```typescript
const result = calculateFromWeight({ wetWeightGrams: 120, dryWeightGrams: 100, method: 'oven' });
```

#### `calculateFromProbe(reading: ProbeReading): MoistureResult`
```typescript
const result = calculateFromProbe({ resistance: 500, temperatureC: 25, hayType: HayType.Grass, depthCm: 30 });
```

#### `analyzeMoisture(reading: ProbeReading | WeightReading): MoistureResult`
Auto-detects input type and routes to the appropriate calculator. Useful when accepting mixed input sources.
```typescript
const result = analyzeMoisture({ wetWeightGrams: 100, dryWeightGrams: 85, method: 'oven' });
```

#### `getBalingThreshold(hayType: HayType, currentMoisture: MoisturePercent, baleType: string, ambientTemperatureC: number): SafeBalingThreshold`
```typescript
const threshold = getBalingThreshold(HayType.Legume, 14.2 as MoisturePercent, 'large-square', 28);
```

#### `assessFireRisk(moisturePercent: MoisturePercent): FireRiskLevel`
```typescript
const risk = assessFireRisk(22.5 as MoisturePercent);
```

#### `getStorageRecommendation(moisturePercent: MoisturePercent, hayType: HayType): StorageRecommendation[]`
```typescript
const recs = getStorageRecommendation(17.5 as MoisturePercent, HayType.Legume);
```

## Hay Type Reference

| Hay Type | Safe Baling Threshold | Notes |
|----------|----------------------|-------|
| **Grass** | ≤18% | Hollow stems allow better air circulation and heat dissipation |
| **Legume** | ≤15% | Dense stems and high protein content increase heating risk |
| **Mixed** | ≤16-17% | Intermediate threshold based on grass/legume ratio |

## Fire Risk Levels

| Level | Moisture Range | Condition |
|-------|---------------|-----------|
| **None** | <15% | Safe for storage and transport |
| **Low** | 15-18% | Normal curing range, routine monitoring |
| **Moderate** | 18-20% | Elevated risk, check bale temperatures weekly |
| **High** | 20-25% | Thermophilic bacteria active, daily monitoring required |
| **Critical** | >25% | Immediate action required, high combustion risk |

## Agronomic Basis

## Advanced Usage

```typescript
import { 
  calculateFromProbe, 
  getBalingThreshold, 
  assessFireRisk, 
  getStorageRecommendation,
  HayType,
  type MoisturePercent 
} from '@adametherzlab/hay-moisture';

// Field measurement with temperature compensation
const moisture = calculateFromProbe({
  resistance: 450,
  temperatureC: 32,
  hayType: HayType.Legume,
  depthCm: 45
});

const threshold = getBalingThreshold(
  HayType.Legume, 
  moisture.moisturePercent, 
  'large-square', 
  32
);

if (!threshold.isSafe) {
  console.warn(`Over limit by ${threshold.safetyMarginPercent}%`);
  const risk = assessFireRisk(moisture.moisturePercent);
  const actions = getStorageRecommendation(moisture.moisturePercent, HayType.Legume);
  
  console.log(`Fire risk: ${risk}`);
  actions.forEach(rec => console.log(`${rec.urgency}: ${rec.action}`));
} else {
  console.log('Safe to bale!');
}
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md)

## License

MIT (c) [AdametherzLab](https://github.com/AdametherzLab)