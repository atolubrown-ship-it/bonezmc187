create extension if not exists pgcrypto with schema extensions;

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  code_hash text,
  code_issued_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
create policy "read own profile" on public.profiles
  for select to authenticated using (auth.uid() = user_id);

create function public.create_username() returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  insert into profiles (user_id, username)
  values (auth.uid(), 'wisher-' || encode(gen_random_bytes(5), 'hex'))
  on conflict (user_id) do nothing;
end $$;

-- Returns the code once. Only a hash is stored.
create function public.issue_activation_code(replace_existing boolean default false) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare code text := upper(encode(gen_random_bytes(6), 'hex'));
begin
  update profiles set code_hash = crypt(code, gen_salt('bf')), code_issued_at = now()
  where user_id = auth.uid() and (code_hash is null or replace_existing);
  if not found then return null; end if;
  return code;
end $$;

create function public.complete_registration() returns void
language sql security definer set search_path = public as $$
  update profiles set completed_at = coalesce(completed_at, now())
  where user_id = auth.uid() and code_hash is not null;
$$;

revoke execute on function public.create_username(), public.issue_activation_code(boolean),
  public.complete_registration() from public, anon;
grant execute on function public.create_username(), public.issue_activation_code(boolean),
  public.complete_registration() to authenticated;
