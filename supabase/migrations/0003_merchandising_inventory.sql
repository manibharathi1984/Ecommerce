-- GreenCart: merchandising and inventory foundation
-- Adds database-managed storefront content and an auditable stock ledger.
-- Apply after 0001_initial_schema.sql and 0002_seed_initial_catalogue.sql.

create table if not exists public.store_banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  image_url text not null,
  target_url text,
  placement text not null default 'home_hero'
    check (placement in ('home_hero','home_promo','category')),
  sort_order integer not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create table if not exists public.home_sections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  section_type text not null
    check (section_type in ('featured_products','category_list','banner','product_collection')),
  configuration jsonb not null default '{}'::jsonb
    check (jsonb_typeof(configuration) = 'object'),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  discount_type text not null check (discount_type in ('percentage','fixed')),
  discount_value integer not null check (discount_value > 0),
  minimum_order_paise integer not null default 0 check (minimum_order_paise >= 0),
  maximum_discount_paise integer check (maximum_discount_paise is null or maximum_discount_paise > 0),
  product_id uuid references public.products(id) on delete cascade,
  category_id uuid references public.categories(id) on delete cascade,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at),
  check (not (product_id is not null and category_id is not null)),
  check (discount_type <> 'percentage' or discount_value <= 100)
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text not null default '',
  discount_type text not null check (discount_type in ('percentage','fixed')),
  discount_value integer not null check (discount_value > 0),
  minimum_order_paise integer not null default 0 check (minimum_order_paise >= 0),
  maximum_discount_paise integer check (maximum_discount_paise is null or maximum_discount_paise > 0),
  usage_limit integer check (usage_limit is null or usage_limit > 0),
  usage_count integer not null default 0 check (usage_count >= 0),
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at),
  check (discount_type <> 'percentage' or discount_value <= 100),
  check (usage_limit is null or usage_count <= usage_limit)
);

create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete restrict,
  quantity_delta integer not null check (quantity_delta <> 0),
  reason text not null check (reason in ('opening_stock','restock','correction','damage','return','order')),
  note text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists stock_movements_product_created_idx
  on public.stock_movements(product_id, created_at desc);
create index if not exists store_banners_active_order_idx
  on public.store_banners(placement, is_active, sort_order);
create index if not exists home_sections_active_order_idx
  on public.home_sections(is_active, sort_order);
create index if not exists promotions_active_window_idx
  on public.promotions(is_active, starts_at, ends_at);

alter table public.store_banners enable row level security;
alter table public.home_sections enable row level security;
alter table public.promotions enable row level security;
alter table public.coupons enable row level security;
alter table public.stock_movements enable row level security;

drop policy if exists "Public reads active banners" on public.store_banners;
create policy "Public reads active banners" on public.store_banners
for select using (
  (is_active = true
   and (starts_at is null or starts_at <= now())
   and (ends_at is null or ends_at > now()))
  or public.is_admin()
);
drop policy if exists "Admins manage banners" on public.store_banners;
create policy "Admins manage banners" on public.store_banners
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public reads active home sections" on public.home_sections;
create policy "Public reads active home sections" on public.home_sections
for select using (is_active = true or public.is_admin());
drop policy if exists "Admins manage home sections" on public.home_sections;
create policy "Admins manage home sections" on public.home_sections
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public reads active promotions" on public.promotions;
create policy "Public reads active promotions" on public.promotions
for select using (
  (is_active = true
   and (starts_at is null or starts_at <= now())
   and (ends_at is null or ends_at > now()))
  or public.is_admin()
);
drop policy if exists "Admins manage promotions" on public.promotions;
create policy "Admins manage promotions" on public.promotions
for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Coupon codes are validated and redeemed only by a trusted checkout function.
-- Public browser queries cannot enumerate coupon records or mutate usage counts.
drop policy if exists "Admins manage coupons" on public.coupons;
create policy "Admins manage coupons" on public.coupons
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins read stock movement ledger" on public.stock_movements;
create policy "Admins read stock movement ledger" on public.stock_movements
for select to authenticated using (public.is_admin());
drop policy if exists "Admins append stock movement ledger" on public.stock_movements;
create policy "Admins append stock movement ledger" on public.stock_movements
for insert to authenticated with check (public.is_admin());

drop trigger if exists store_banners_updated_at on public.store_banners;
create trigger store_banners_updated_at before update on public.store_banners
for each row execute function public.set_updated_at();
drop trigger if exists home_sections_updated_at on public.home_sections;
create trigger home_sections_updated_at before update on public.home_sections
for each row execute function public.set_updated_at();
drop trigger if exists promotions_updated_at on public.promotions;
create trigger promotions_updated_at before update on public.promotions
for each row execute function public.set_updated_at();
drop trigger if exists coupons_updated_at on public.coupons;
create trigger coupons_updated_at before update on public.coupons
for each row execute function public.set_updated_at();

-- Product stock remains on products.stock_quantity for fast reads.
-- Every admin stock adjustment must be paired with a ledger row by a trusted
-- admin workflow/Edge Function; never accept a browser-supplied final stock value
-- as authoritative during checkout.
