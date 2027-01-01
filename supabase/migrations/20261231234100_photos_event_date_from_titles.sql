-- Prefer dates already written in photo titles/captions over upload day.

update public.photos as photos
set event_date = make_date((parsed.parts)[3]::int, (parsed.parts)[1]::int, (parsed.parts)[2]::int)
from (
  select
    id,
    regexp_match(coalesce(title, '') || ' ' || coalesce(caption, ''), '(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})') as parts
  from public.photos
) as parsed
where photos.id = parsed.id
  and parsed.parts is not null
  and (parsed.parts)[1]::int between 1 and 12
  and (parsed.parts)[2]::int between 1 and 31;

update public.photos as photos
set event_date = make_date(2000 + (parsed.parts)[3]::int, (parsed.parts)[1]::int, (parsed.parts)[2]::int)
from (
  select
    id,
    regexp_match(coalesce(title, '') || ' ' || coalesce(caption, ''), '(\d{1,2})[-/.](\d{1,2})[-/.](\d{2})(?!\d)') as parts
  from public.photos
) as parsed
where photos.id = parsed.id
  and parsed.parts is not null
  and (parsed.parts)[1]::int between 1 and 12
  and (parsed.parts)[2]::int between 1 and 31;
