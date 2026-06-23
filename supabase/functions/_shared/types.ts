export type HousingStatus = "renting" | "owning" | "unknown";

export type EstimateRequest = {
  currentAddress: string;
  destinationAddressOrZip: string;
  householdSize: number;
  vehicles: number;
  annualIncome: number;
  housingStatus: HousingStatus;
  currentMonthlyHousingCost?: number;
  destinationMonthlyHousingCost?: number;
  commuteDaysPerWeek?: number;
  oneWayCommuteMiles?: number;
};

export type LocationSummary = {
  id?: string;
  rawInput: string;
  normalizedAddress?: string | null;
  city?: string | null;
  county?: string | null;
  state?: string | null;
  postalCode?: string | null;
  country: string;
  latitude?: number | null;
  longitude?: number | null;
  geocodeSource?: string | null;
  geocodeConfidence?: number | null;
};

export type EstimateLineItem = {
  category: string;
  currentMonthlyCost: number | null;
  destinationMonthlyCost: number | null;
  monthlyDifference: number;
  annualDifference: number;
  confidence: number | null;
  explanation: string | null;
  sortOrder: number;
};
