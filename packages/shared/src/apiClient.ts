import { EstimateRequest, EstimateResponse, SavedEstimateSummary } from "./types";

type ClientOptions = {
  supabaseUrl: string;
  accessToken: string;
};

function functionUrl(supabaseUrl: string, functionName: string) {
  return `${supabaseUrl.replace(/\/$/, "")}/functions/v1/${functionName}`;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = payload?.error ?? `Request failed with ${response.status}`;
    throw new Error(message);
  }
  return payload as T;
}

export async function createRelocationEstimate(
  options: ClientOptions,
  request: EstimateRequest
): Promise<EstimateResponse> {
  const response = await fetch(functionUrl(options.supabaseUrl, "estimate-relocation"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${options.accessToken}`
    },
    body: JSON.stringify(request)
  });
  return parseResponse<EstimateResponse>(response);
}

export async function listSavedEstimates(options: ClientOptions): Promise<SavedEstimateSummary[]> {
  const response = await fetch(functionUrl(options.supabaseUrl, "list-estimates"), {
    headers: {
      Authorization: `Bearer ${options.accessToken}`
    }
  });
  const payload = await parseResponse<{ estimates: SavedEstimateSummary[] }>(response);
  return payload.estimates;
}
