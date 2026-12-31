alter table public.site_settings add column if not exists language text not null default 'en' check (language in ('en','de')), add column if not exists german jsonb not null default '{}';
