import { EstimateLineItem, EstimateRequest, LocationSummary } from "./types.ts";

export const calculationVersion = "demo-v1";

// Demo-only multipliers. These are intentionally not authoritative cost data.
// Replace this module with provider-backed calculators as real datasets are added.
const stateFactors: Record<string, number> = {
  CA: 1.28,
  NY: 1.24,
  WA: 1.12,
  CO: 1.05,
  IL: 1,
  TX: 0.96,
  GA: 0.92
};

export function calculateEstimate(
  request: EstimateRequest,
  currentLocation: LocationSummary,
  destinationLocation: LocationSummary
) {
  const currentFactor = factorFor(currentLocation.state);
  const destinationFactor = factorFor(destinationLocation.state);
  const householdSize = request.householdSize || 1;
  const vehicles = request.vehicles || 0;
  const commuteDays = request.commuteDaysPerWeek ?? 0;
  const commuteMiles = request.oneWayCommuteMiles ?? 0;

  const currentHousing = request.currentMonthlyHousingCost ?? demoHousing(request.housingStatus, householdSize, currentFactor);
  const destinationHousing = request.destinationMonthlyHousingCost ?? demoHousing(request.housingStatus, householdSize, destinationFactor);
  const categories: EstimateLineItem[] = [
    line("Housing", currentHousing, destinationHousing, 0.68, "Uses user-entered housing costs when provided; otherwise a demo state multiplier placeholder.", 10),
    line("Utilities", 170 * householdSize * currentFactor, 170 * householdSize * destinationFactor, 0.5, "Placeholder utility estimate. Replace with EIA and utility territory data.", 20),
    line("Transportation / fuel", transportCost(vehicles, commuteDays, commuteMiles, currentFactor), transportCost(vehicles, commuteDays, commuteMiles, destinationFactor), commuteMiles ? 0.62 : 0.35, "Uses commute inputs plus demo fuel multipliers. Replace with route distance and fuel APIs.", 30),
    line("Healthcare", 125 * householdSize * currentFactor, 125 * householdSize * destinationFactor, 0.35, "Directional placeholder. Replace with CMS, ACA rating area, or employer premium data.", 40),
    line("Taxes", taxCost(request.annualIncome, currentFactor), taxCost(request.annualIncome, destinationFactor), 0.42, "Simple effective-tax placeholder. Replace with state/local tax engine.", 50),
    line("Insurance", (80 + vehicles * 120) * currentFactor, (80 + vehicles * 120) * destinationFactor, 0.32, "State-level insurance placeholder. ZIP-level accuracy usually requires quote/rating data.", 60),
    line("Groceries / general cost index", 310 * householdSize * currentFactor, 310 * householdSize * destinationFactor, 0.5, "Demo grocery/general cost multiplier. Replace with USDA and regional index data.", 70)
  ];

  const monthlyDifference = round(categories.reduce((sum, item) => sum + item.monthlyDifference, 0));
  const annualDifference = round(monthlyDifference * 12);
  const overallConfidence = roundTo(
    categories.reduce((sum, item) => sum + (item.confidence ?? 0), 0) / categories.length,
    2
  );

  return { lineItems: categories, monthlyDifference, annualDifference, overallConfidence };
}

function factorFor(state?: string | null) {
  return state ? stateFactors[state] ?? 1 : 1;
}

function demoHousing(status: string, householdSize: number, factor: number) {
  const base = status === "owning" ? 2350 : status === "renting" ? 1850 : 2000;
  return base * factor + householdSize * 90;
}

function transportCost(vehicles: number, commuteDays: number, oneWayMiles: number, factor: number) {
  const fuelAndWearPerMile = 0.28 * factor;
  return vehicles * commuteDays * 4.33 * oneWayMiles * 2 * fuelAndWearPerMile;
}

function taxCost(annualIncome: number, factor: number) {
  return (annualIncome * (0.055 * factor)) / 12;
}

function line(category: string, current: number, destination: number, confidence: number, explanation: string, sortOrder: number): EstimateLineItem {
  const currentMonthlyCost = round(current);
  const destinationMonthlyCost = round(destination);
  const monthlyDifference = round(destinationMonthlyCost - currentMonthlyCost);
  return {
    category,
    currentMonthlyCost,
    destinationMonthlyCost,
    monthlyDifference,
    annualDifference: round(monthlyDifference * 12),
    confidence,
    explanation,
    sortOrder
  };
}

function round(value: number) {
  return Math.round(value);
}

function roundTo(value: number, decimals: number) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}
