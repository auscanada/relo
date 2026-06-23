import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { calculateEstimate, calculationVersion } from "../_shared/calculate.ts";
import { corsHeaders, jsonResponse } from "../_shared/cors.ts";
import { placeholderGeocode } from "../_shared/geocode.ts";
import { LocationSummary } from "../_shared/types.ts";
import { validateEstimateRequest } from "../_shared/validation.ts";

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return jsonResponse({ error: "Function is not configured." }, 500);

  const authHeader = request.headers.get("Authorization") ?? "";
  const supabase = createClient(supabaseUrl, serviceKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false }
  });

  const { data: userData, error: userError } = await supabase.auth.getUser(authHeader.replace("Bearer ", ""));
  if (userError || !userData.user) return jsonResponse({ error: "Authentication required." }, 401);

  const body = await request.json().catch(() => null);
  const parsed = validateEstimateRequest(body);
  if (!parsed.data) return jsonResponse({ error: parsed.error }, 400);

  const requestData = parsed.data;
  let estimateId: string | null = null;

  try {
    const currentLocation = await insertLocation(supabase, placeholderGeocode(requestData.currentAddress));
    const destinationLocation = await insertLocation(supabase, placeholderGeocode(requestData.destinationAddressOrZip));
    const calculation = calculateEstimate(requestData, currentLocation, destinationLocation);

    const { data: estimate, error: estimateError } = await supabase
      .from("estimates")
      .insert({
        user_id: userData.user.id,
        current_location_id: currentLocation.id,
        destination_location_id: destinationLocation.id,
        household_size: requestData.householdSize,
        vehicles: requestData.vehicles,
        annual_income: requestData.annualIncome,
        housing_status: requestData.housingStatus,
        current_monthly_housing_cost: requestData.currentMonthlyHousingCost ?? null,
        destination_monthly_housing_cost: requestData.destinationMonthlyHousingCost ?? null,
        commute_days_per_week: requestData.commuteDaysPerWeek ?? null,
        one_way_commute_miles: requestData.oneWayCommuteMiles ?? null,
        monthly_difference: calculation.monthlyDifference,
        annual_difference: calculation.annualDifference,
        overall_confidence: calculation.overallConfidence,
        calculation_version: calculationVersion
      })
      .select("id, created_at")
      .single();

    if (estimateError) throw estimateError;
    estimateId = estimate.id;

    const { data: lineItems, error: lineItemError } = await supabase
      .from("estimate_line_items")
      .insert(
        calculation.lineItems.map((item) => ({
          estimate_id: estimate.id,
          category: item.category,
          current_monthly_cost: item.currentMonthlyCost,
          destination_monthly_cost: item.destinationMonthlyCost,
          monthly_difference: item.monthlyDifference,
          annual_difference: item.annualDifference,
          confidence: item.confidence,
          explanation: item.explanation,
          sort_order: item.sortOrder
        }))
      )
      .select("*")
      .order("sort_order");

    if (lineItemError) throw lineItemError;

    await logCall(supabase, userData.user.id, estimateId, 200, true, null, requestData);

    return jsonResponse({
      estimateId: estimate.id,
      monthlyDifference: calculation.monthlyDifference,
      annualDifference: calculation.annualDifference,
      overallConfidence: calculation.overallConfidence,
      calculationVersion,
      currentLocation,
      destinationLocation,
      lineItems: (lineItems ?? []).map(mapLineItem),
      createdAt: estimate.created_at
    });
  } catch (error) {
    await logCall(supabase, userData.user.id, estimateId, 500, false, error instanceof Error ? error.message : "Unknown error", requestData);
    return jsonResponse({ error: "Could not create estimate." }, 500);
  }
});

async function insertLocation(supabase: ReturnType<typeof createClient>, location: LocationSummary): Promise<LocationSummary> {
  const { data: existing, error: lookupError } = await supabase
    .from("locations")
    .select("*")
    .eq("raw_input", location.rawInput)
    .eq("geocode_source", location.geocodeSource)
    .maybeSingle();

  if (lookupError) throw lookupError;
  if (existing) return mapLocation(existing);

  const { data, error } = await supabase
    .from("locations")
    .insert({
      raw_input: location.rawInput,
      normalized_address: location.normalizedAddress,
      city: location.city,
      county: location.county,
      state: location.state,
      postal_code: location.postalCode,
      country: location.country,
      latitude: location.latitude,
      longitude: location.longitude,
      geocode_source: location.geocodeSource,
      geocode_confidence: location.geocodeConfidence
    })
    .select("*")
    .single();

  if (error) throw error;
  return mapLocation(data);
}

function mapLocation(row: Record<string, unknown>): LocationSummary {
  return {
    id: String(row.id),
    rawInput: String(row.raw_input),
    normalizedAddress: row.normalized_address as string | null,
    city: row.city as string | null,
    county: row.county as string | null,
    state: row.state as string | null,
    postalCode: row.postal_code as string | null,
    country: String(row.country ?? "US"),
    latitude: row.latitude === null ? null : Number(row.latitude),
    longitude: row.longitude === null ? null : Number(row.longitude),
    geocodeSource: row.geocode_source as string | null,
    geocodeConfidence: row.geocode_confidence === null ? null : Number(row.geocode_confidence)
  };
}

function mapLineItem(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    category: String(row.category),
    currentMonthlyCost: row.current_monthly_cost === null ? null : Number(row.current_monthly_cost),
    destinationMonthlyCost: row.destination_monthly_cost === null ? null : Number(row.destination_monthly_cost),
    monthlyDifference: Number(row.monthly_difference),
    annualDifference: Number(row.annual_difference),
    confidence: row.confidence === null ? null : Number(row.confidence),
    explanation: row.explanation as string | null,
    sortOrder: Number(row.sort_order ?? 0)
  };
}

async function logCall(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  estimateId: string | null,
  responseStatus: number,
  success: boolean,
  errorMessage: string | null,
  requestSummary: unknown
) {
  await supabase.from("api_call_logs").insert({
    user_id: userId,
    estimate_id: estimateId,
    service_name: "estimate-relocation",
    endpoint: "/functions/v1/estimate-relocation",
    request_summary: requestSummary,
    response_status: responseStatus,
    success,
    error_message: errorMessage
  });
}
