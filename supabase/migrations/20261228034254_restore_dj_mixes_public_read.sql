-- Restore public mix reads for the homepage, plus admin delete.
-- The original 20260429150000 policies are missing on production.

drop policy if exists "Public read approved or featured dj_mixes" on public.dj_mixes;

create policy "Public read approved or featured dj_mixes"
on public.dj_mixes
for select
using (status in ('approved', 'featured'));

drop policy if exists "Admins delete dj_mixes" on public.dj_mixes;

create policy "Admins delete dj_mixes"
on public.dj_mixes
for delete
to authenticated
using ((auth.jwt () -> 'app_metadata' ->> 'role') = 'admin');
