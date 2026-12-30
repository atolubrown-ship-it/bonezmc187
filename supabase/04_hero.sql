alter table public.site_settings add column if not exists hero_video_opacity int not null default 75 check (hero_video_opacity between 0 and 100);
