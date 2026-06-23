import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen">
      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="mb-3 text-sm font-bold uppercase tracking-wide text-teal">Relo</p>
          <h1 className="text-5xl font-bold tracking-normal">Estimate what a move changes month to month.</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            Compare a current full address against a destination address or ZIP code, then see a transparent category-by-category relocation estimate.
          </p>
          <div className="mt-8 flex gap-3">
            <Link className="button button-primary" href="/auth">Sign in</Link>
            <Link className="button button-secondary" href="/estimates/new">Create estimate</Link>
          </div>
        </div>
        <div className="rounded-lg border border-line bg-white p-6 shadow-soft">
          <h2 className="text-xl font-semibold">MVP categories</h2>
          <ul className="mt-4 grid gap-3 text-muted">
            <li>Housing, utilities, transportation, healthcare</li>
            <li>Taxes, insurance, groceries, and general cost index</li>
            <li>Confidence scores and explanations on every line item</li>
            <li>Saved estimates through Supabase Auth and Postgres</li>
          </ul>
        </div>
      </section>
    </main>
  );
}
