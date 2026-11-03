-- Private, resumable case snapshots. The composite key permits separate saves
-- for each case/seed while user ownership is enforced below through RLS.
create table if not exists public.casebound_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  case_id text not null check (char_length(case_id) between 1 and 100),
  save_key text not null check (char_length(save_key) between 1 and 180),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'),
  client_updated_at timestamptz not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, case_id, save_key)
);

-- Append-only anonymous outcome events support aggregate verdict statistics;
-- no profile, dialogue choice or evidence history is exposed publicly.
create table if not exists public.casebound_verdict_events (
  event_id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  case_id text not null check (char_length(case_id) between 1 and 100),
  outcome_category text not null check (
    outcome_category in ('acquittal', 'mistrial', 'conviction')
  ),
  completed_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- Deny by default, then grant authenticated anonymous sessions access only to
-- operations protected by the ownership policies below.
alter table public.casebound_progress enable row level security;
alter table public.casebound_verdict_events enable row level security;

revoke all on public.casebound_progress from anon;
revoke all on public.casebound_verdict_events from anon;
revoke all on public.casebound_progress from authenticated;
revoke all on public.casebound_verdict_events from authenticated;

grant select, insert, update on public.casebound_progress to authenticated;
grant insert on public.casebound_verdict_events to authenticated;

-- Players may read and update only snapshots whose user_id matches auth.uid().
drop policy if exists "casebound_progress_select_own" on public.casebound_progress;
create policy "casebound_progress_select_own"
on public.casebound_progress
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "casebound_progress_insert_own" on public.casebound_progress;
create policy "casebound_progress_insert_own"
on public.casebound_progress
for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "casebound_progress_update_own" on public.casebound_progress;
create policy "casebound_progress_update_own"
on public.casebound_progress
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- Verdict events are insert-only for clients, preventing users from rewriting
-- the aggregate after a result has been recorded.
drop policy if exists "casebound_verdict_insert_own" on public.casebound_verdict_events;
create policy "casebound_verdict_insert_own"
on public.casebound_verdict_events
for insert
to authenticated
with check ((select auth.uid()) = user_id);

-- The security-definer RPC reveals aggregate counts only. It never returns rows,
-- user identifiers or save snapshots to another player.
create or replace function public.casebound_verdict_statistics(
  requested_case_id text
)
returns table (
  total bigint,
  acquittal bigint,
  mistrial bigint,
  conviction bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    count(*) as total,
    count(*) filter (where outcome_category = 'acquittal') as acquittal,
    count(*) filter (where outcome_category = 'mistrial') as mistrial,
    count(*) filter (where outcome_category = 'conviction') as conviction
  from public.casebound_verdict_events
  where case_id = requested_case_id
    and char_length(requested_case_id) between 1 and 100;
$$;

revoke all on function public.casebound_verdict_statistics(text) from public;
revoke all on function public.casebound_verdict_statistics(text) from anon;
grant execute on function public.casebound_verdict_statistics(text) to authenticated;

-- Supports the aggregate query without changing its privacy boundary.
create index if not exists casebound_verdict_case_category_idx
on public.casebound_verdict_events (case_id, outcome_category);
