"use client";

import { AppHeader } from "@/components/AppHeader";
import { EstimateDetail } from "@/components/EstimateDetail";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import { listSavedEstimates, SavedEstimateSummary } from "@relo/shared";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function DashboardPage() {
  const router = useRouter();
  const [estimates, setEstimates] = useState<SavedEstimateSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createSupabaseBrowserClient();
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.push("/auth");
        return;
      }
      try {
        setEstimates(await listSavedEstimates({
          supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
          accessToken: data.session.access_token
        }));
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Could not load estimates.");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [router]);

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-6xl space-y-5 px-6 py-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Saved estimates</h1>
            <p className="text-muted">Newest relocation comparisons appear first.</p>
          </div>
          <Link className="button button-primary" href="/estimates/new">New estimate</Link>
        </div>
        {loading && <p>Loading estimates...</p>}
        {error && <p className="rounded-md bg-red-50 p-3 text-red-800">{error}</p>}
        {!loading && estimates.length === 0 && <p className="rounded-lg border border-line bg-white p-6">No estimates yet.</p>}
        {estimates.map((estimate) => (
          <div key={estimate.estimateId} className="space-y-3">
            <p className="text-sm text-muted">Created {new Date(estimate.createdAt).toLocaleString()}</p>
            <EstimateDetail estimate={estimate} />
          </div>
        ))}
      </main>
    </>
  );
}
