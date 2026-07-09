-- =============================================================================
-- Momentum Phase 16: Habit + routine step completion history
-- Habits build momentum/streaks only — never goal milestone progress.
-- =============================================================================

alter table public.habits
  add column if not exists frequency_config jsonb;

comment on column public.habits.frequency_config is
  'Optional schedule for custom frequency, e.g. {"days_of_week":[1,3,5]} or {"interval_days":2}';

-- -----------------------------------------------------------------------------
-- habit_completions
-- -----------------------------------------------------------------------------
create table public.habit_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  habit_id uuid not null references public.habits (id) on delete cascade,
  completed_on date not null,
  completed_at timestamptz not null default now(),
  notes text,
  created_at timestamptz not null default now(),
  constraint habit_completions_habit_date_unique unique (habit_id, completed_on)
);

create index habit_completions_user_id_idx on public.habit_completions (user_id);
create index habit_completions_habit_id_idx on public.habit_completions (habit_id);
create index habit_completions_completed_on_idx on public.habit_completions (completed_on desc);

alter table public.habit_completions enable row level security;

create policy "habit_completions_select_own" on public.habit_completions
  for select using (auth.uid() = user_id);

create policy "habit_completions_insert_own" on public.habit_completions
  for insert with check (auth.uid() = user_id);

create policy "habit_completions_update_own" on public.habit_completions
  for update using (auth.uid() = user_id);

create policy "habit_completions_delete_own" on public.habit_completions
  for delete using (auth.uid() = user_id);

create trigger habit_completions_enforce_habit_owner
  before insert or update on public.habit_completions
  for each row execute function public.enforce_user_owns_habit();

-- -----------------------------------------------------------------------------
-- routine_step_completions
-- -----------------------------------------------------------------------------
create table public.routine_step_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  routine_id uuid not null references public.routines (id) on delete cascade,
  routine_step_id uuid not null references public.routine_steps (id) on delete cascade,
  completed_on date not null,
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint routine_step_completions_step_date_unique unique (routine_step_id, completed_on)
);

create index routine_step_completions_user_id_idx on public.routine_step_completions (user_id);
create index routine_step_completions_routine_id_idx on public.routine_step_completions (routine_id);
create index routine_step_completions_step_id_idx on public.routine_step_completions (routine_step_id);
create index routine_step_completions_completed_on_idx on public.routine_step_completions (completed_on desc);

alter table public.routine_step_completions enable row level security;

create policy "routine_step_completions_select_own" on public.routine_step_completions
  for select using (auth.uid() = user_id);

create policy "routine_step_completions_insert_own" on public.routine_step_completions
  for insert with check (auth.uid() = user_id);

create policy "routine_step_completions_update_own" on public.routine_step_completions
  for update using (auth.uid() = user_id);

create policy "routine_step_completions_delete_own" on public.routine_step_completions
  for delete using (auth.uid() = user_id);

create or replace function public.enforce_routine_step_completion_refs()
returns trigger
language plpgsql
as $$
begin
  if not exists (
    select 1
    from public.routine_steps rs
    join public.routines r on r.id = rs.routine_id
    where rs.id = new.routine_step_id
      and rs.routine_id = new.routine_id
      and rs.user_id = new.user_id
      and r.user_id = new.user_id
      and rs.deleted_at is null
      and r.deleted_at is null
  ) then
    raise exception 'routine_step_id must belong to routine_id and user';
  end if;
  return new;
end;
$$;

create trigger routine_step_completions_enforce_refs
  before insert or update on public.routine_step_completions
  for each row execute function public.enforce_routine_step_completion_refs();
