import { EstimateRequest } from "./types.ts";

export function validateEstimateRequest(value: unknown): { data?: EstimateRequest; error?: string } {
  if (!value || typeof value !== "object") return { error: "Request body must be an object." };
  const body = value as Record<string, unknown>;
  const requiredStrings = ["currentAddress", "destinationAddressOrZip"];
  for (const key of requiredStrings) {
    if (typeof body[key] !== "string" || String(body[key]).trim().length < 5) {
      return { error: `${key} is required.` };
    }
  }

  const householdSize = numberValue(body.householdSize);
  const vehicles = numberValue(body.vehicles);
  const annualIncome = numberValue(body.annualIncome);
  if (!Number.isInteger(householdSize) || householdSize < 1 || householdSize > 20) return { error: "householdSize must be 1-20." };
  if (!Number.isInteger(vehicles) || vehicles < 0 || vehicles > 10) return { error: "vehicles must be 0-10." };
  if (annualIncome < 0) return { error: "annualIncome must be non-negative." };

  const housingStatus = body.housingStatus;
  if (housingStatus !== "renting" && housingStatus !== "owning" && housingStatus !== "unknown") {
    return { error: "housingStatus must be renting, owning, or unknown." };
  }

  return {
    data: {
      currentAddress: String(body.currentAddress).trim(),
      destinationAddressOrZip: String(body.destinationAddressOrZip).trim(),
      householdSize,
      vehicles,
      annualIncome,
      housingStatus,
      currentMonthlyHousingCost: optionalNumber(body.currentMonthlyHousingCost),
      destinationMonthlyHousingCost: optionalNumber(body.destinationMonthlyHousingCost),
      commuteDaysPerWeek: optionalNumber(body.commuteDaysPerWeek),
      oneWayCommuteMiles: optionalNumber(body.oneWayCommuteMiles)
    }
  };
}

function numberValue(value: unknown) {
  return typeof value === "number" ? value : Number(value);
}

function optionalNumber(value: unknown) {
  if (value === undefined || value === null || value === "") return undefined;
  const parsed = numberValue(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}
