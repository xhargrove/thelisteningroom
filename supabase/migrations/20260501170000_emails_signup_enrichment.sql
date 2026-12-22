-- Richer signup capture + QR source attribution for the mailing list.
alter table public.emails
add column if not exists source text,
add column if not exists phone text,
add column if not exists sms_opt_in boolean not null default false,
add column if not exists city text,
add column if not exists interests text[] not null default '{}';

create index if not exists emails_source_idx on public.emails (source);

comment on column public.emails.source is 'Signup origin tag (e.g. QR placement like flyer-may); null for legacy rows.';
comment on column public.emails.sms_opt_in is 'True when the person checked SMS consent alongside a phone number.';
