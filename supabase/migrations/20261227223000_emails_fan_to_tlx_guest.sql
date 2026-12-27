-- Rename the mailing-list guest role from Fan to TLX Guest.
update public.emails
set role = 'TLX Guest'
where role = 'Fan';
