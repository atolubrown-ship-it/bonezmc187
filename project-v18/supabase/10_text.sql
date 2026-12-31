alter table public.site_settings add column if not exists site_text jsonb not null default '{}';
