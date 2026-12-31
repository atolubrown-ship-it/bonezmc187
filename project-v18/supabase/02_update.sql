create table public.site_settings (
  id int primary key default 1 check (id = 1),
  name text not null default 'Your Site Name',
  description text not null default 'Register, receive your activation code and follow your progress.',
  logo_url text, hero_image_url text,
  hero_title text not null default 'Tell us you’re ready to wish',
  about text not null default 'This is a place to register, get your own username and follow your progress. Verify your email, keep your activation code safe and come back any time.',
  individuals text not null default 'Anyone with an email address can take part. Register once, then return whenever you like.',
  contact_email text, social_url text,
  sender_name text, email_footer text,
  registered int not null default 0, received int not null default 0,
  fulfilled int not null default 0, active int not null default 0,
  stats_are_sample boolean not null default true
);
insert into public.site_settings default values;
create table public.reviews (
  id bigint generated always as identity primary key,
  name text not null, body text not null,
  rating int not null check (rating between 1 and 5),
  published boolean not null default false
);
create table public.contact_messages (
  id bigint generated always as identity primary key,
  name text not null check (length(name) between 1 and 100),
  email text not null check (length(email) <= 254),
  message text not null check (length(message) between 1 and 2000),
  created_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
alter table public.reviews enable row level security;
alter table public.contact_messages enable row level security;
create policy "public settings" on public.site_settings for select using (true);
create policy "published reviews" on public.reviews for select using (published);
create policy "send message" on public.contact_messages for insert with check (true);

drop function public.complete_registration();
create function public.complete_registration() returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update profiles set completed_at = now()
  where user_id = auth.uid() and code_hash is not null and completed_at is null;
  return found;
end $$;
revoke execute on function public.complete_registration() from public, anon;
grant execute on function public.complete_registration() to authenticated;
