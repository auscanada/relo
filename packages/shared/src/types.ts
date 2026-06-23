export type HousingStatus = "renting" | "owning" | "unknown";

export type EstimateCategory =
  | "Housing"
  | "Utilities"
  | "Transportation / fuel"
  | "Healthcare"
  | "Taxes"
  | "Insurance"
  | "Groceries / general cost index";

export interface EstimateRequest {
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
}

export interface LocationSummary {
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
}

export interface EstimateLineItem {
  id?: string;
  category: EstimateCategory;
  currentMonthlyCost: number | null;
  destinationMonthlyCost: number | null;
  monthlyDifference: number;
  annualDifference: number;
  confidence: number | null;
  explanation: string | null;
  sortOrder?: number;
}

export interface EstimateResponse {
  estimateId: string;
  monthlyDifference: number;
  annualDifference: number;
  overallConfidence: number;
  calculationVersion: string;
  currentLocation: LocationSummary;
  destinationLocation: LocationSummary;
  lineItems: EstimateLineItem[];
  createdAt?: string;
}

export interface SavedEstimateSummary {
  estimateId: string;
  monthlyDifference: number;
  annualDifference: number;
  overallConfidence: number | null;
  calculationVersion: string;
  currentLocation: LocationSummary | null;
  destinationLocation: LocationSummary | null;
  lineItems: EstimateLineItem[];
  createdAt: string;
}
