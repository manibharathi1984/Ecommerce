-- Remove inherited PUBLIC execution on the admin predicate.
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
