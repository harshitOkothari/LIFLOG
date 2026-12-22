-- safe to run again
create table if not exists public.liflog_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.liflog_state enable row level security;
revoke all on public.liflog_state from anon;
grant select, insert, update, delete on public.liflog_state to authenticated;
drop policy if exists "own row" on public.liflog_state;
create policy "own row" on public.liflog_state for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- lets a signed-in user delete their own account (their row goes with it)
create or replace function public.delete_me() returns void
language sql security definer set search_path = ''
as $$ delete from auth.users where id = auth.uid(); $$;
revoke execute on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
