-- Admin-curated homepage mix embeds (Mixcloud, SoundCloud, YouTube, etc.).
-- Public mix submissions stay in dj_mixes and no longer drive the homepage.

create table if not exists public.embedded_mixes (
  id uuid primary key default gen_random_uuid (),
  title text not null,
  dj_name text,
  mix_url text not null,
  platform text,
  published boolean not null default false,
  created_at timestamptz not null default now (),
  updated_at timestamptz not null default now ()
);

create index if not exists embedded_mixes_published_created_at_idx
  on public.embedded_mixes (published, created_at desc);

comment on table public.embedded_mixes is 'Admin-added mix embeds shown on the homepage';

alter table public.embedded_mixes enable row level security;

revoke all on table public.embedded_mixes from public, anon, authenticated;
grant select on table public.embedded_mixes to anon, authenticated;
grant select, insert, update, delete on table public.embedded_mixes to authenticated;
grant select, insert, update, delete on table public.embedded_mixes to service_role;

drop policy if exists "Allow read published embedded mixes" on public.embedded_mixes;
create policy "Allow read published embedded mixes"
on public.embedded_mixes
for select
to anon
using (published = true);

drop policy if exists "Allow authenticated read published embedded mixes" on public.embedded_mixes;
create policy "Allow authenticated read published embedded mixes"
on public.embedded_mixes
for select
to authenticated
using (published = true);

drop policy if exists "Admins select all embedded mixes" on public.embedded_mixes;
create policy "Admins select all embedded mixes"
on public.embedded_mixes
for select
to authenticated
using ((select (auth.jwt () -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "Admins insert embedded mixes" on public.embedded_mixes;
create policy "Admins insert embedded mixes"
on public.embedded_mixes
for insert
to authenticated
with check ((select (auth.jwt () -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "Admins update embedded mixes" on public.embedded_mixes;
create policy "Admins update embedded mixes"
on public.embedded_mixes
for update
to authenticated
using ((select (auth.jwt () -> 'app_metadata' ->> 'role')) = 'admin')
with check ((select (auth.jwt () -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "Admins delete embedded mixes" on public.embedded_mixes;
create policy "Admins delete embedded mixes"
on public.embedded_mixes
for delete
to authenticated
using ((select (auth.jwt () -> 'app_metadata' ->> 'role')) = 'admin');

-- Keep the currently featured homepage mix visible after the switch.
insert into public.embedded_mixes (title, dj_name, mix_url, platform, published)
select
  m.mix_title,
  nullif(trim(m.dj_name), ''),
  trim(m.mix_link),
  nullif(trim(m.platform), ''),
  true
from public.dj_mixes m
where m.status = 'featured'
  and m.mix_link is not null
  and trim(m.mix_link) <> ''
  and not exists (
    select 1
    from public.embedded_mixes e
    where e.mix_url = trim(m.mix_link)
  );
