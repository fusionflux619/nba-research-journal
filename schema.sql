-- Run only in the dedicated journal project.
begin;
create table public.nba_journals (
 owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 revision bigint not null check (revision > 0),
 predictions jsonb not null check (jsonb_typeof(predictions) = 'array')
);
alter table public.nba_journals enable row level security;
revoke all on public.nba_journals from public, anon, authenticated;
grant select, insert, update on public.nba_journals to authenticated;
create policy "Own journal only" on public.nba_journals for all to authenticated
 using ((select auth.uid()) = owner_id)
 with check ((select auth.uid()) = owner_id);
commit;
