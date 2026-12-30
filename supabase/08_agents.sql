create table if not exists public.agent_ids (code text primary key);
alter table public.agent_ids enable row level security;  -- no public policy: visitors cannot read the list
grant all on public.agent_ids to service_role;
alter table public.profiles
  add column if not exists referral_id text,
  add column if not exists referral_attempts int not null default 0;

drop function if exists public.complete_registration();
create or replace function public.complete_registration(ref text) returns text
language plpgsql security definer set search_path = public as $$
declare p profiles; found_code text;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if p.user_id is null or p.code_hash is null then return 'invalid'; end if;
  if p.completed_at is not null then return 'already'; end if;
  if p.referral_attempts >= 10 then return 'locked'; end if;
  select code into found_code from agent_ids where lower(code) = lower(trim(ref));
  if found_code is null then
    update profiles set referral_attempts = referral_attempts + 1 where user_id = p.user_id;
    return 'invalid';
  end if;
  update profiles set completed_at = now(), referral_id = found_code where user_id = p.user_id;
  return 'ok';
end $$;
revoke execute on function public.complete_registration(text) from public, anon;
grant execute on function public.complete_registration(text) to authenticated;
