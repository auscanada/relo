"use client";

import { EstimateResponse, SavedEstimateSummary } from "@relo/shared";

type Props = {
  estimate: EstimateResponse | SavedEstimateSummary;
};

export function EstimateDetail({ estimate }: Props) {
  return (
    <section className="space-y-5">
      <div className="grid gap-4 md:grid-cols-3">
        <Summary label="Monthly difference" value={money(estimate.monthlyDifference)} />
        <Summary label="Annual difference" value={money(estimate.annualDifference)} />
        <Summary label="Overall confidence" value={`${Math.round((estimate.overallConfidence ?? 0) * 100)}%`} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <LocationCard title="Current location" location={estimate.currentLocation} />
        <LocationCard title="Destination location" location={estimate.destinationLocation} />
      </div>

      <div className="overflow-x-auto rounded-lg border border-line bg-white shadow-soft">
        <table className="min-w-[820px] w-full text-left text-sm">
          <thead className="bg-panel text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Current</th>
              <th className="px-4 py-3">Destination</th>
              <th className="px-4 py-3">Monthly diff</th>
              <th className="px-4 py-3">Annual diff</th>
              <th className="px-4 py-3">Confidence</th>
              <th className="px-4 py-3">Explanation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {estimate.lineItems.map((item) => (
              <tr key={`${estimate.estimateId}-${item.category}`}>
                <td className="px-4 py-3 font-semibold">{item.category}</td>
                <td className="px-4 py-3">{item.currentMonthlyCost === null ? "n/a" : money(item.currentMonthlyCost)}</td>
                <td className="px-4 py-3">{item.destinationMonthlyCost === null ? "n/a" : money(item.destinationMonthlyCost)}</td>
                <td className="px-4 py-3">{money(item.monthlyDifference)}</td>
                <td className="px-4 py-3">{money(item.annualDifference)}</td>
                <td className="px-4 py-3">{item.confidence === null ? "n/a" : `${Math.round(item.confidence * 100)}%`}</td>
                <td className="px-4 py-3 text-muted">{item.explanation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  );
}

function LocationCard({ title, location }: { title: string; location: EstimateResponse["currentLocation"] | SavedEstimateSummary["currentLocation"] }) {
  if (!location) return null;
  return (
    <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-2 text-muted">{location.normalizedAddress ?? location.rawInput}</p>
      <p className="mt-2 text-sm text-muted">
        {[location.city, location.state, location.postalCode].filter(Boolean).join(", ") || "Location details unavailable"}
      </p>
      <p className="mt-2 text-sm">Geocode: {location.geocodeSource ?? "unknown"} / {Math.round((location.geocodeConfidence ?? 0) * 100)}%</p>
    </div>
  );
}

function money(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}
