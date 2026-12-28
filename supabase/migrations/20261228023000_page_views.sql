-- First-party public page views for admin traffic stats.
-- Writes go through the service role from /api/page-view. No public insert policy.

create table if not exists public.page_views (
  id uuid primary key default gen_random_uuid (),
  path text not null,
  referrer text,
  visitor_id text not null,
  created_at timestamptz not null default now ()
);

create index if not exists page_views_created_at_idx on public.page_views (created_at desc);
create index if not exists page_views_path_created_at_idx on public.page_views (path, created_at desc);
create index if not exists page_views_visitor_created_at_idx on public.page_views (visitor_id, created_at desc);

comment on table public.page_views is 'Anonymous public page views for admin traffic reporting';

alter table public.page_views enable row level security;

revoke all on table public.page_views from public, anon, authenticated;
grant select on table public.page_views to authenticated;
grant select, insert on table public.page_views to service_role;

drop policy if exists "Admins select page views" on public.page_views;

create policy "Admins select page views"
on public.page_views for select
to authenticated
using ((auth.jwt () -> 'app_metadata' ->> 'role') = 'admin');
