import { LocationSummary } from "./types.ts";

const zipPattern = /^\d{5}(-\d{4})?$/;
const statePattern = /\b(AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|IA|ID|IL|IN|KS|KY|LA|MA|MD|ME|MI|MN|MO|MS|NC|ND|NE|NH|NJ|NM|NV|NY|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VA|VT|WA|WI|WV|WY)\b/i;

// Placeholder geocoding only. Production should use Census, Mapbox, Google,
// USPS/Smarty/Melissa, or another normalized address provider.
const demoStateCentroids: Record<string, { latitude: number; longitude: number; city: string }> = {
  CA: { latitude: 34.0522, longitude: -118.2437, city: "Los Angeles" },
  TX: { latitude: 30.2672, longitude: -97.7431, city: "Austin" },
  NY: { latitude: 40.7128, longitude: -74.006, city: "New York" },
  GA: { latitude: 33.749, longitude: -84.388, city: "Atlanta" },
  IL: { latitude: 41.8781, longitude: -87.6298, city: "Chicago" },
  WA: { latitude: 47.6062, longitude: -122.3321, city: "Seattle" },
  CO: { latitude: 39.7392, longitude: -104.9903, city: "Denver" }
};

export function placeholderGeocode(rawInput: string): LocationSummary {
  const trimmed = rawInput.trim();
  const zipMatch = trimmed.match(/\b\d{5}(?:-\d{4})?\b/);
  const stateMatch = trimmed.match(statePattern);
  const state = stateMatch?.[1]?.toUpperCase() ?? null;
  const centroid = state ? demoStateCentroids[state] : undefined;
  const commaParts = trimmed.split(",").map((part) => part.trim()).filter(Boolean);
  const city = zipPattern.test(trimmed) ? null : commaParts.length >= 2 ? commaParts[commaParts.length - 2] : centroid?.city ?? null;

  return {
    rawInput: trimmed,
    normalizedAddress: zipPattern.test(trimmed) ? `ZIP ${trimmed.slice(0, 5)}` : trimmed,
    city,
    county: null,
    state,
    postalCode: zipMatch?.[0]?.slice(0, 5) ?? (zipPattern.test(trimmed) ? trimmed.slice(0, 5) : null),
    country: "US",
    latitude: centroid?.latitude ?? null,
    longitude: centroid?.longitude ?? null,
    geocodeSource: "placeholder",
    geocodeConfidence: zipPattern.test(trimmed) ? 0.45 : state ? 0.55 : 0.35
  };
}
