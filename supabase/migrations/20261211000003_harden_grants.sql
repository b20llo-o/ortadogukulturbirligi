-- Functions get EXECUTE for PUBLIC by default, so revoking only from anon was not enough.
-- Admin-only functions: signed-in users only (they also check is_admin() inside).
revoke execute on function public.admin_dashboard_stats() from public, anon;
revoke execute on function public.admin_form_counts() from public, anon;
grant execute on function public.admin_dashboard_stats() to authenticated;
grant execute on function public.admin_form_counts() to authenticated;

-- Trigger function: never callable through the API.
revoke execute on function public.log_change() from public, anon, authenticated;
