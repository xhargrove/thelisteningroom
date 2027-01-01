-- Optional custom artwork for homepage mix embeds when platform thumbnails are missing.

alter table public.embedded_mixes
  add column if not exists artwork_url text;

comment on column public.embedded_mixes.artwork_url is
  'Optional custom mix artwork URL. Homepage falls back to Mixcloud, SoundCloud, or YouTube artwork when empty.';
