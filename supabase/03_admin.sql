alter table public.site_settings
  add column if not exists meta_title text, add column if not exists hero_video_url text,
  add column if not exists privacy text, add column if not exists terms text;
alter table public.contact_messages add column if not exists read boolean not null default false;

create or replace function public.limit_contact() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.read := false; new.created_at := now();
  if (select count(*) from contact_messages where lower(email) = lower(new.email) and created_at > now() - interval '1 hour') >= 3
     or (select count(*) from contact_messages where created_at > now() - interval '10 minutes') >= 30
  then raise exception 'rate_limited'; end if;
  return new;
end $$;
drop trigger if exists contact_limit on public.contact_messages;
create trigger contact_limit before insert on public.contact_messages
  for each row execute function public.limit_contact();
