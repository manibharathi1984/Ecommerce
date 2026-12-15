-- GreenCart security hardening: keep trigger-only helpers out of the Data API.
alter function public.set_updated_at() set search_path = public;
alter function public.is_admin() set search_path = public;

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.protect_profile_role() from public, anon, authenticated;
revoke all on function public.notify_order_customer() from public, anon, authenticated;
revoke all on function public.notify_support_reply() from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;

-- is_admin is intentionally used by RLS predicates and only returns a boolean.
grant execute on function public.is_admin() to anon, authenticated;
