create table if not exists public.video_views (
  viewer text not null,
  video text not null,
  watched_at timestamptz not null default now(),
  primary key (viewer, video)
);
alter table public.video_views enable row level security;  -- server only
grant all on public.video_views to service_role;
alter table public.profiles add column if not exists visitor_id text;
