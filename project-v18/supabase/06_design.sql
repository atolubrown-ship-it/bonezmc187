alter table public.site_settings
  add column if not exists sponsor_logos text[] not null default '{}',
  add column if not exists hero_fit text not null default 'cover' check (hero_fit in ('cover','contain')),
  add column if not exists hero_zoom int not null default 100 check (hero_zoom between 50 and 250),
  add column if not exists hero_x int not null default 50 check (hero_x between 0 and 100),
  add column if not exists hero_y int not null default 50 check (hero_y between 0 and 100),
  add column if not exists reviews_label text not null default 'Reviews',
  add column if not exists policy_label text not null default 'Policy',
  add column if not exists reviews_color text not null default '#202020',
  add column if not exists policy_color text not null default '#303030',
  add column if not exists username_prefix text not null default 'member-' check (username_prefix ~ '^[A-Za-z0-9_-]{1,20}$'),
  add column if not exists username_digits int not null default 6 check (username_digits between 1 and 12),
  add column if not exists username_next bigint not null default 1 check (username_next >= 0);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800, array['image/png','image/jpeg','image/webp','video/mp4','video/quicktime'])
on conflict (id) do nothing;

update public.site_settings set username_digits = 6 where id = 1 and username_digits = 4;

create or replace function public.create_username() returns void
language plpgsql security definer set search_path = public, extensions as $$
declare p text; d int; low bigint; n bigint;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  select username_prefix, least(greatest(username_digits, 4), 12) into p, d from site_settings where id = 1;
  low := (10 ^ (d - 1))::bigint;
  loop
    exit when exists (select 1 from profiles where user_id = auth.uid());
    n := low + (('x' || encode(gen_random_bytes(7), 'hex'))::bit(56)::bigint % (low * 9));
    insert into profiles (user_id, username) values (auth.uid(), p || n::text)
    on conflict do nothing;
  end loop;
end $$;
