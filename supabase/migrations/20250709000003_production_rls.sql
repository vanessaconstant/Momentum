-- =============================================================================
-- Momentum Phase 5: Row Level Security
-- Users can only access their own rows. Soft delete via UPDATE (deleted_at).
-- =============================================================================

-- Helper: standard RLS policies for user-owned tables
-- Applied per table below.

-- goals
alter table public.goals enable row level security;

create policy "goals_select_own" on public.goals
  for select using (auth.uid() = user_id);

create policy "goals_insert_own" on public.goals
  for insert with check (auth.uid() = user_id);

create policy "goals_update_own" on public.goals
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "goals_delete_own" on public.goals
  for delete using (auth.uid() = user_id);

-- projects
alter table public.projects enable row level security;

create policy "projects_select_own" on public.projects
  for select using (auth.uid() = user_id);

create policy "projects_insert_own" on public.projects
  for insert with check (auth.uid() = user_id);

create policy "projects_update_own" on public.projects
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "projects_delete_own" on public.projects
  for delete using (auth.uid() = user_id);

-- milestones
alter table public.milestones enable row level security;

create policy "milestones_select_own" on public.milestones
  for select using (auth.uid() = user_id);

create policy "milestones_insert_own" on public.milestones
  for insert with check (auth.uid() = user_id);

create policy "milestones_update_own" on public.milestones
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "milestones_delete_own" on public.milestones
  for delete using (auth.uid() = user_id);

-- tasks
alter table public.tasks enable row level security;

create policy "tasks_select_own" on public.tasks
  for select using (auth.uid() = user_id);

create policy "tasks_insert_own" on public.tasks
  for insert with check (auth.uid() = user_id);

create policy "tasks_update_own" on public.tasks
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "tasks_delete_own" on public.tasks
  for delete using (auth.uid() = user_id);

-- habits
alter table public.habits enable row level security;

create policy "habits_select_own" on public.habits
  for select using (auth.uid() = user_id);

create policy "habits_insert_own" on public.habits
  for insert with check (auth.uid() = user_id);

create policy "habits_update_own" on public.habits
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "habits_delete_own" on public.habits
  for delete using (auth.uid() = user_id);

-- routines
alter table public.routines enable row level security;

create policy "routines_select_own" on public.routines
  for select using (auth.uid() = user_id);

create policy "routines_insert_own" on public.routines
  for insert with check (auth.uid() = user_id);

create policy "routines_update_own" on public.routines
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "routines_delete_own" on public.routines
  for delete using (auth.uid() = user_id);

-- routine_steps
alter table public.routine_steps enable row level security;

create policy "routine_steps_select_own" on public.routine_steps
  for select using (auth.uid() = user_id);

create policy "routine_steps_insert_own" on public.routine_steps
  for insert with check (auth.uid() = user_id);

create policy "routine_steps_update_own" on public.routine_steps
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "routine_steps_delete_own" on public.routine_steps
  for delete using (auth.uid() = user_id);

-- calendar_events
alter table public.calendar_events enable row level security;

create policy "calendar_events_select_own" on public.calendar_events
  for select using (auth.uid() = user_id);

create policy "calendar_events_insert_own" on public.calendar_events
  for insert with check (auth.uid() = user_id);

create policy "calendar_events_update_own" on public.calendar_events
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "calendar_events_delete_own" on public.calendar_events
  for delete using (auth.uid() = user_id);

-- notes
alter table public.notes enable row level security;

create policy "notes_select_own" on public.notes
  for select using (auth.uid() = user_id);

create policy "notes_insert_own" on public.notes
  for insert with check (auth.uid() = user_id);

create policy "notes_update_own" on public.notes
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "notes_delete_own" on public.notes
  for delete using (auth.uid() = user_id);

-- file_assets
alter table public.file_assets enable row level security;

create policy "file_assets_select_own" on public.file_assets
  for select using (auth.uid() = user_id);

create policy "file_assets_insert_own" on public.file_assets
  for insert with check (auth.uid() = user_id);

create policy "file_assets_update_own" on public.file_assets
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "file_assets_delete_own" on public.file_assets
  for delete using (auth.uid() = user_id);

-- activity_log
alter table public.activity_log enable row level security;

create policy "activity_log_select_own" on public.activity_log
  for select using (auth.uid() = user_id);

create policy "activity_log_insert_own" on public.activity_log
  for insert with check (auth.uid() = user_id);

create policy "activity_log_update_own" on public.activity_log
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "activity_log_delete_own" on public.activity_log
  for delete using (auth.uid() = user_id);
