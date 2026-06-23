"use client";

import { AppHeader } from "@/components/AppHeader";
import { EstimateDetail } from "@/components/EstimateDetail";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import { createRelocationEstimate, EstimateRequest, EstimateResponse, estimateRequestSchema } from "@relo/shared";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

const initialForm: EstimateRequest = {
  currentAddress: "",
  destinationAddressOrZip: "",
  householdSize: 2,
  vehicles: 1,
  annualIncome: 75000,
  housingStatus: "unknown",
  currentMonthlyHousingCost: undefined,
  destinationMonthlyHousingCost: undefined,
  commuteDaysPerWeek: 5,
  oneWayCommuteMiles: 10
};

export default function NewEstimatePage() {
  const router = useRouter();
  const [form, setForm] = useState<EstimateRequest>(initialForm);
  const [result, setResult] = useState<EstimateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function checkSession() {
      const { data } = await createSupabaseBrowserClient().auth.getSession();
      if (!data.session) router.push("/auth");
      setReady(true);
    }
    void checkSession();
  }, [router]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const parsed = estimateRequestSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check the form.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data } = await supabase.auth.getSession();
      if (!data.session) throw new Error("Please sign in again.");
      setResult(await createRelocationEstimate({
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
        accessToken: data.session.access_token
      }, parsed.data));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create estimate.");
    } finally {
      setLoading(false);
    }
  }

  if (!ready) return <main className="p-8">Loading...</main>;

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        <div>
          <h1 className="text-3xl font-bold">New relocation estimate</h1>
          <p className="mt-1 text-muted">Placeholder estimates are marked by confidence and explanation so real datasets can replace them later.</p>
        </div>

        <form className="rounded-lg border border-line bg-white p-6 shadow-soft" onSubmit={submit}>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField label="Current full address" value={form.currentAddress} onChange={(value) => setForm({ ...form, currentAddress: value })} />
            <TextField label="Destination address or ZIP" value={form.destinationAddressOrZip} onChange={(value) => setForm({ ...form, destinationAddressOrZip: value })} />
            <NumberField label="Household size" value={form.householdSize} onChange={(value) => setForm({ ...form, householdSize: value })} />
            <NumberField label="Vehicles" value={form.vehicles} onChange={(value) => setForm({ ...form, vehicles: value })} />
            <NumberField label="Annual household income" value={form.annualIncome} onChange={(value) => setForm({ ...form, annualIncome: value })} />
            <label>
              <span className="label">Housing status</span>
              <select className="field" value={form.housingStatus} onChange={(event) => setForm({ ...form, housingStatus: event.target.value as EstimateRequest["housingStatus"] })}>
                <option value="unknown">Unknown</option>
                <option value="renting">Renting</option>
                <option value="owning">Owning</option>
              </select>
            </label>
            <NumberField label="Current monthly housing cost" value={form.currentMonthlyHousingCost} onChange={(value) => setForm({ ...form, currentMonthlyHousingCost: value })} optional />
            <NumberField label="Destination monthly housing cost" value={form.destinationMonthlyHousingCost} onChange={(value) => setForm({ ...form, destinationMonthlyHousingCost: value })} optional />
            <NumberField label="Commute days per week" value={form.commuteDaysPerWeek} onChange={(value) => setForm({ ...form, commuteDaysPerWeek: value })} optional />
            <NumberField label="One-way commute miles" value={form.oneWayCommuteMiles} onChange={(value) => setForm({ ...form, oneWayCommuteMiles: value })} optional />
          </div>
          {error && <p className="mt-4 rounded-md bg-red-50 p-3 text-red-800">{error}</p>}
          <button className="button button-primary mt-5" disabled={loading} type="submit">
            {loading ? "Estimating..." : "Create estimate"}
          </button>
        </form>

        {result && <EstimateDetail estimate={result} />}
      </main>
    </>
  );
}

function TextField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label>
      <span className="label">{label}</span>
      <input className="field" value={value} onChange={(event) => onChange(event.target.value)} required />
    </label>
  );
}

function NumberField({
  label,
  value,
  onChange,
  optional = false
}: {
  label: string;
  value?: number;
  onChange: (value: number | undefined) => void;
  optional?: boolean;
}) {
  return (
    <label>
      <span className="label">{label}</span>
      <input
        className="field"
        type="number"
        min="0"
        value={value ?? ""}
        required={!optional}
        onChange={(event) => onChange(event.target.value === "" ? undefined : Number(event.target.value))}
      />
    </label>
  );
}
