# Relo

Relo is a relocation cost-of-living estimator foundation. It uses a monorepo with a Next.js web app, Expo mobile app, shared TypeScript package, Supabase Postgres, Supabase Auth, and Supabase Edge Functions.

The current estimate logic is deliberately demo-only. It is centralized in Supabase Edge Functions and marked with `calculation_version = "demo-v1"` so future geocoding and cost-data providers can be added without duplicating business logic in the clients.

## Architecture

- `apps/web` - Next.js App Router web app for landing, auth, dashboard, and estimate creation.
- `apps/mobile` - Expo Router app for login/signup, saved estimates, new estimate, and result display.
- `packages/shared` - shared TypeScript types, zod validation schema, and Edge Function API client helpers.
- `supabase/migrations` - Supabase Postgres schema, indexes, triggers, and RLS policies.
- `supabase/functions` - Edge Functions for `estimate-relocation` and `list-estimates`.
- `supabase/seed` - demo cost data source seed records.

## Security Notes

- Frontend apps only use public Supabase URL and anon key env vars.
- `SUPABASE_SERVICE_ROLE_KEY` appears only in `supabase/functions/.env.example` and is intended only for Edge Function/server execution.
- RLS is enabled on user-owned and operational tables.
- Users can read/update their own profile.
- Users can read their own estimates and associated line items.
- Users can insert their own estimate rows, but line-item and location writes are intended to happen through Edge Functions using service-role credentials.
- `api_call_logs` and `external_api_cache` have no normal-user read policies.

## Required Tools

- Node.js and npm
- Supabase CLI
- Expo CLI through `npx expo`
- A Supabase project or local Supabase stack

Node/npm were not available in the shell where this scaffold was generated, so dependencies were not installed or executed here.

## Environment Files

Copy and fill:

```bash
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env
cp supabase/functions/.env.example supabase/functions/.env
```

Web:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Mobile:

```bash
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

Edge Functions:

```bash
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Do not put service-role keys in web or mobile environment files.

## Install

```bash
npm install
```

## Supabase Setup

Start local Supabase if desired:

```bash
supabase start
```

Apply migrations:

```bash
supabase db push
```

Seed demo data:

```bash
supabase db reset
```

Serve functions locally:

```bash
supabase functions serve estimate-relocation --env-file supabase/functions/.env
supabase functions serve list-estimates --env-file supabase/functions/.env
```

Deploy functions:

```bash
supabase functions deploy estimate-relocation
supabase functions deploy list-estimates
```

## Run Web

```bash
npm run dev:web
```

Deploy `apps/web` to Vercel and set:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Run Mobile

```bash
npm run dev:mobile
```

Then open iOS, Android, or Expo Go from the Expo dev tools.

## Estimate Flow

1. User signs in with Supabase Auth.
2. Web or mobile calls `estimate-relocation` using the shared API client.
3. Edge Function validates the request and authenticated JWT.
4. Edge Function runs placeholder geocoding.
5. Edge Function runs demo placeholder cost calculations.
6. Edge Function saves locations, estimate, line items, and API log records.
7. Web/mobile displays the returned estimate.
8. Saved estimates are loaded through `list-estimates`.

## Where Real APIs Plug In Later

Replace or extend files under `supabase/functions/_shared`:

- `geocode.ts` - Census Geocoder, Mapbox, Google, USPS, Smarty, Melissa.
- `calculate.ts` - category calculators backed by imported datasets or external APIs.

Suggested future data sources:

- HUD FMR/SAFMR for housing.
- EIA for utilities and energy prices.
- Route matrix APIs for commute and moving distance.
- CMS and ACA rating area data for healthcare.
- NAIC or paid rating APIs for insurance.
- State/local tax engines and jurisdiction boundaries for taxes.
- USDA and regional grocery data for groceries.

Keep calculation logic in Edge Functions or backend packages so web and mobile do not fork business rules.
