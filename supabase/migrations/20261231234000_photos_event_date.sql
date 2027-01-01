-- Admin-controlled calendar date used to keep photo posts in chronological order.

alter table public.photos
  add column if not exists event_date date;

comment on column public.photos.event_date is
  'Calendar date for gallery order. Admins set this on each photo post.';

update public.photos
set event_date = (created_at at time zone 'America/New_York')::date
where event_date is null;

create index if not exists photos_published_event_date_idx
  on public.photos (published, event_date desc, created_at desc);
