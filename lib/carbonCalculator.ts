// lib/carbonCalculator.ts
// Emission factors based on real-world data

export type TransportType = "bike" | "car" | "bus" | "train" | "walking";
export type DietType = "vegetarian" | "mixed" | "non-vegetarian";

export interface CarbonInput {
  transportType: TransportType;
  distance: number; // km/day
  electricity: number; // kWh/month
  diet: DietType;
  shopping: number; // INR/month
  waste: number; // bags/week
}

export interface CarbonOutput {
  transportEmission: number;
  electricityEmission: number;
  dietEmission: number;
  shoppingEmission: number;
  wasteEmission: number;
  totalEmission: number;
  score: number; // 0-100
  scoreLabel: "green" | "moderate" | "high";
}

// kg CO₂ per km
const TRANSPORT_FACTORS: Record<TransportType, number> = {
  bike: 0.05,
  car: 0.21,
  bus: 0.10,
  train: 0.04,
  walking: 0,
};

// kg CO₂ per kWh
const ELECTRICITY_FACTOR = 0.82;

// kg CO₂ per month
const DIET_FACTORS: Record<DietType, number> = {
  vegetarian: 50,
  mixed: 100,
  "non-vegetarian": 180,
};

// kg CO₂ per ₹100
const SHOPPING_FACTOR = 0.5;

// kg CO₂ per trash bag
const WASTE_FACTOR = 2;

export function calculateCarbon(input: CarbonInput): CarbonOutput {
  // Transport: daily km × 30 days × factor
  const transportEmission = input.distance * 30 * TRANSPORT_FACTORS[input.transportType];

  // Electricity: monthly kWh × factor
  const electricityEmission = input.electricity * ELECTRICITY_FACTOR;

  // Diet: fixed monthly value
  const dietEmission = DIET_FACTORS[input.diet];

  // Shopping: (amount / 100) × factor
  const shoppingEmission = (input.shopping / 100) * SHOPPING_FACTOR;

  // Waste: bags/week × 4 weeks × factor
  const wasteEmission = input.waste * 4 * WASTE_FACTOR;

  const totalEmission = 
    transportEmission + electricityEmission + dietEmission + 
    shoppingEmission + wasteEmission;

  // Score: inverse of emission, normalized
  // Average Indian monthly footprint ~500 kg CO₂
  // Score 100 = 0 emissions, Score 0 = 1000+ kg
  const rawScore = Math.max(0, 100 - (totalEmission / 10));
  const score = Math.round(Math.min(100, rawScore));

  const scoreLabel: "green" | "moderate" | "high" =
    score >= 80 ? "green" : score >= 50 ? "moderate" : "high";

  return {
    transportEmission: Math.round(transportEmission * 10) / 10,
    electricityEmission: Math.round(electricityEmission * 10) / 10,
    dietEmission: Math.round(dietEmission * 10) / 10,
    shoppingEmission: Math.round(shoppingEmission * 10) / 10,
    wasteEmission: Math.round(wasteEmission * 10) / 10,
    totalEmission: Math.round(totalEmission * 10) / 10,
    score,
    scoreLabel,
  };
}

export function getRecommendations(input: CarbonInput, output: CarbonOutput): string[] {
  const recommendations: string[] = [];

  if (output.transportEmission > 50) {
    recommendations.push("🚌 Try using public transportation twice a week to cut your travel emissions.");
  }
  if (input.transportType === "car") {
    recommendations.push("🚲 Consider cycling for short distances under 5 km — zero emissions and great exercise.");
  }
  if (output.electricityEmission > 200) {
    recommendations.push("💡 Switch to LED lighting and unplug unused devices to reduce electricity use.");
  }
  if (input.diet === "non-vegetarian") {
    recommendations.push("🥗 Reducing meat consumption by one day a week can lower your food emissions by 15%.");
  }
  if (input.shopping > 10000) {
    recommendations.push("🛍️ Consider buying durable, repairable products with lower environmental impact.");
  }
  if (input.waste > 8) {
    recommendations.push("♻️ Improve waste segregation and start composting to reduce landfill emissions.");
  }
  if (output.totalEmission < 200) {
    recommendations.push("🌟 Excellent! Your footprint is well below average. Keep inspiring others!");
  }

  return recommendations;
}
