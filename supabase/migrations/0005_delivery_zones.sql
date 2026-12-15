-- GreenCart Phase 14: merchant-managed PIN serviceability and delivery estimates.
-- This is a local delivery configuration table, not a live courier-provider API.
create table if not exists public.delivery_zones (
  id uuid primary key default gen_random_uuid(),
  postal_code varchar(6) not null unique check (postal_code ~ '^[0-9]{6}$'),
  is_serviceable boolean not null default true,
  delivery_fee_paise integer not null default 0 check (delivery_fee_paise >= 0),
  minimum_order_paise integer not null default 0 check (minimum_order_paise >= 0),
  estimated_min_days integer not null default 1 check (estimated_min_days between 0 and 90),
  estimated_max_days integer not null default 3 check (estimated_max_days between estimated_min_days and 90),
  notes text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists delivery_zones_active_pin_idx
  on public.delivery_zones(postal_code,is_active);

alter table public.delivery_zones enable row level security;
drop policy if exists "Public reads active delivery zones" on public.delivery_zones;
create policy "Public reads active delivery zones" on public.delivery_zones
for select using (is_active = true or public.is_admin());
drop policy if exists "Admins manage delivery zones" on public.delivery_zones;
create policy "Admins manage delivery zones" on public.delivery_zones
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop trigger if exists delivery_zones_updated_at on public.delivery_zones;
create trigger delivery_zones_updated_at before update on public.delivery_zones
for each row execute function public.set_updated_at();
