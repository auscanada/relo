create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.locations (
  id uuid primary key default gen_random_uuid(),
  raw_input text not null,
  normalized_address text,
  city text,
  county text,
  state text,
  postal_code text,
  country text not null default 'US',
  latitude numeric,
  longitude numeric,
  geocode_source text,
  geocode_confidence numeric,
  created_at timestamptz not null default now()
);

create table public.cost_data_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  source_type text not null,
  geographic_granularity text,
  url text,
  notes text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.cost_factors (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references public.cost_data_sources(id),
  category text not null,
  country text not null default 'US',
  state text,
  county text,
  city text,
  postal_code text,
  value numeric not null,
  value_type text not null,
  effective_date date,
  confidence numeric,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create table public.estimates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  current_location_id uuid references public.locations(id),
  destination_location_id uuid references public.locations(id),
  household_size integer,
  vehicles integer,
  annual_income numeric,
  housing_status text,
  current_monthly_housing_cost numeric,
  destination_monthly_housing_cost numeric,
  commute_days_per_week integer,
  one_way_commute_miles numeric,
  monthly_difference numeric not null,
  annual_difference numeric not null,
  overall_confidence numeric,
  calculation_version text not null,
  created_at timestamptz not null default now()
);

create table public.estimate_line_items (
  id uuid primary key default gen_random_uuid(),
  estimate_id uuid not null references public.estimates(id) on delete cascade,
  category text not null,
  current_monthly_cost numeric,
  destination_monthly_cost numeric,
  monthly_difference numeric not null,
  annual_difference numeric not null,
  confidence numeric,
  explanation text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.api_call_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  estimate_id uuid references public.estimates(id),
  service_name text not null,
  endpoint text,
  request_summary jsonb,
  response_status integer,
  success boolean not null default false,
  error_message text,
  created_at timestamptz not null default now()
);

create table public.external_api_cache (
  id uuid primary key default gen_random_uuid(),
  cache_key text unique not null,
  provider text not null,
  request jsonb,
  response jsonb not null,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index locations_postal_code_idx on public.locations(postal_code);
create index estimates_user_created_idx on public.estimates(user_id, created_at desc);
create index estimate_line_items_estimate_idx on public.estimate_line_items(estimate_id, sort_order);
create index cost_factors_lookup_idx on public.cost_factors(category, country, state, county, city, postal_code);
create index api_call_logs_user_created_idx on public.api_call_logs(user_id, created_at desc);
create index external_api_cache_expires_idx on public.external_api_cache(expires_at);

create trigger profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

create trigger cost_data_sources_updated_at before update on public.cost_data_sources
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.locations enable row level security;
alter table public.cost_data_sources enable row level security;
alter table public.cost_factors enable row level security;
alter table public.estimates enable row level security;
alter table public.estimate_line_items enable row level security;
alter table public.api_call_logs enable row level security;
alter table public.external_api_cache enable row level security;

create policy "Users can read own profile"
on public.profiles for select
to authenticated
using (id = auth.uid());

create policy "Users can update own profile"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy "Users can read locations attached to own estimates"
on public.locations for select
to authenticated
using (
  exists (
    select 1 from public.estimates
    where estimates.user_id = auth.uid()
      and (
        estimates.current_location_id = locations.id
        or estimates.destination_location_id = locations.id
      )
  )
);

create policy "Authenticated users can read cost data sources"
on public.cost_data_sources for select
to authenticated
using (active = true);

create policy "Authenticated users can read cost factors"
on public.cost_factors for select
to authenticated
using (true);

create policy "Users can read own estimates"
on public.estimates for select
to authenticated
using (user_id = auth.uid());

create policy "Users can insert own estimates"
on public.estimates for insert
to authenticated
with check (user_id = auth.uid());

create policy "Users can read own estimate line items"
on public.estimate_line_items for select
to authenticated
using (
  exists (
    select 1 from public.estimates
    where estimates.id = estimate_line_items.estimate_id
      and estimates.user_id = auth.uid()
  )
);

-- No direct normal-user policies for api_call_logs or external_api_cache.
-- No direct normal-user insert policy for locations or estimate_line_items.
-- Edge Functions use service-role credentials for operational writes/reads.
