-- Admin-controlled calendar date used to keep videos in chronological order.

alter table public.videos
  add column if not exists event_date date;

comment on column public.videos.event_date is
  'Calendar date for video order. Admins set this on each video entry.';

update public.videos
set event_date = (created_at at time zone 'America/New_York')::date
where event_date is null;

update public.videos as videos
set event_date = make_date((parsed.parts)[3]::int, (parsed.parts)[1]::int, (parsed.parts)[2]::int)
from (
  select
    id,
    regexp_match(coalesce(title, ''), '(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})') as parts
  from public.videos
) as parsed
where videos.id = parsed.id
  and parsed.parts is not null
  and (parsed.parts)[1]::int between 1 and 12
  and (parsed.parts)[2]::int between 1 and 31;

update public.videos as videos
set event_date = make_date(2000 + (parsed.parts)[3]::int, (parsed.parts)[1]::int, (parsed.parts)[2]::int)
from (
  select
    id,
    regexp_match(coalesce(title, ''), '(\d{1,2})[-/.](\d{1,2})[-/.](\d{2})(?!\d)') as parts
  from public.videos
) as parsed
where videos.id = parsed.id
  and parsed.parts is not null
  and (parsed.parts)[1]::int between 1 and 12
  and (parsed.parts)[2]::int between 1 and 31;

create index if not exists videos_published_event_date_idx
  on public.videos (published, event_date desc, created_at desc);
