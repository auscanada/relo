import { EstimateResponse } from "@relo/shared";

let latestEstimate: EstimateResponse | null = null;

export function setLatestEstimate(estimate: EstimateResponse) {
  latestEstimate = estimate;
}

export function getLatestEstimate() {
  return latestEstimate;
}
