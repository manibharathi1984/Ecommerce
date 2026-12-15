-- Public catalogue policies need only expose active rows.
drop policy if exists "Anyone reads active categories" on public.categories;
create policy "Anyone reads active categories" on public.categories
for select to anon, authenticated using (is_active = true);

drop policy if exists "Anyone reads active products" on public.products;
create policy "Anyone reads active products" on public.products
for select to anon, authenticated using (is_active = true);

drop policy if exists "Public reads active delivery zones" on public.delivery_zones;
create policy "Public reads active delivery zones" on public.delivery_zones
for select to anon, authenticated using (is_active = true);

drop policy if exists "Public reads active home sections" on public.home_sections;
create policy "Public reads active home sections" on public.home_sections
for select to anon, authenticated using (is_active = true);

drop policy if exists "Public reads active promotions" on public.promotions;
create policy "Public reads active promotions" on public.promotions
for select to anon, authenticated
using (is_active = true and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now()));

drop policy if exists "Public reads active banners" on public.store_banners;
create policy "Public reads active banners" on public.store_banners
for select to anon, authenticated
using (is_active = true and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now()));

revoke execute on function public.is_admin() from anon;
grant execute on function public.is_admin() to authenticated;
