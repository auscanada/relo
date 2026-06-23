import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, jsonResponse } from "../_shared/cors.ts";

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "GET") return jsonResponse({ error: "Method not allowed." }, 405);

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

  const { data, error } = await supabase
    .from("estimates")
    .select(`
      id,
      monthly_difference,
      annual_difference,
      overall_confidence,
      calculation_version,
      created_at,
      current_location:locations!estimates_current_location_id_fkey(*),
      destination_location:locations!estimates_destination_location_id_fkey(*),
      estimate_line_items(*)
    `)
    .eq("user_id", userData.user.id)
    .order("created_at", { ascending: false });

  if (error) return jsonResponse({ error: "Could not load estimates." }, 500);

  return jsonResponse({
    estimates: (data ?? []).map((row) => ({
      estimateId: row.id,
      monthlyDifference: Number(row.monthly_difference),
      annualDifference: Number(row.annual_difference),
      overallConfidence: row.overall_confidence === null ? null : Number(row.overall_confidence),
      calculationVersion: row.calculation_version,
      createdAt: row.created_at,
      currentLocation: mapLocation(row.current_location),
      destinationLocation: mapLocation(row.destination_location),
      lineItems: [...(row.estimate_line_items ?? [])]
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
        .map((item) => ({
          id: item.id,
          category: item.category,
          currentMonthlyCost: item.current_monthly_cost === null ? null : Number(item.current_monthly_cost),
          destinationMonthlyCost: item.destination_monthly_cost === null ? null : Number(item.destination_monthly_cost),
          monthlyDifference: Number(item.monthly_difference),
          annualDifference: Number(item.annual_difference),
          confidence: item.confidence === null ? null : Number(item.confidence),
          explanation: item.explanation,
          sortOrder: item.sort_order
        }))
    }))
  });
});

function mapLocation(row: Record<string, unknown> | null) {
  if (!row) return null;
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
