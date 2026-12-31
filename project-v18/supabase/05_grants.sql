-- Lets the website reach its tables. Row Level Security still limits which rows are visible.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.site_settings, public.reviews to anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select on public.profiles to authenticated;
grant all on public.profiles, public.site_settings, public.reviews, public.contact_messages to service_role;
