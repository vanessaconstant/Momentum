-- =============================================================================
-- Momentum Phase 6: Row Level Security for draft plan tables
-- Draft data is fully isolated from production. Users own their drafts only.
-- =============================================================================

-- plan_drafts
alter table public.plan_drafts enable row level security;

create policy "plan_drafts_select_own" on public.plan_drafts
  for select using (auth.uid() = user_id);

create policy "plan_drafts_insert_own" on public.plan_drafts
  for insert with check (auth.uid() = user_id);

create policy "plan_drafts_update_own" on public.plan_drafts
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "plan_drafts_delete_own" on public.plan_drafts
  for delete using (auth.uid() = user_id);

-- draft_goals
alter table public.draft_goals enable row level security;

create policy "draft_goals_select_own" on public.draft_goals
  for select using (auth.uid() = user_id);

create policy "draft_goals_insert_own" on public.draft_goals
  for insert with check (auth.uid() = user_id);

create policy "draft_goals_update_own" on public.draft_goals
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "draft_goals_delete_own" on public.draft_goals
  for delete using (auth.uid() = user_id);

-- draft_projects
alter table public.draft_projects enable row level security;

create policy "draft_projects_select_own" on public.draft_projects
  for select using (auth.uid() = user_id);

create policy "draft_projects_insert_own" on public.draft_projects
  for insert with check (auth.uid() = user_id);

create policy "draft_projects_update_own" on public.draft_projects
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "draft_projects_delete_own" on public.draft_projects
  for delete using (auth.uid() = user_id);

-- draft_milestones
alter table public.draft_milestones enable row level security;

create policy "draft_milestones_select_own" on public.draft_milestones
  for select using (auth.uid() = user_id);

create policy "draft_milestones_insert_own" on public.draft_milestones
  for insert with check (auth.uid() = user_id);

create policy "draft_milestones_update_own" on public.draft_milestones
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "draft_milestones_delete_own" on public.draft_milestones
  for delete using (auth.uid() = user_id);

-- draft_tasks
alter table public.draft_tasks enable row level security;

create policy "draft_tasks_select_own" on public.draft_tasks
  for select using (auth.uid() = user_id);

create policy "draft_tasks_insert_own" on public.draft_tasks
  for insert with check (auth.uid() = user_id);

create policy "draft_tasks_update_own" on public.draft_tasks
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "draft_tasks_delete_own" on public.draft_tasks
  for delete using (auth.uid() = user_id);

-- draft_habits
alter table public.draft_habits enable row level security;

create policy "draft_habits_select_own" on public.draft_habits
  for select using (auth.uid() = user_id);

create policy "draft_habits_insert_own" on public.draft_habits
  for insert with check (auth.uid() = user_id);

create policy "draft_habits_update_own" on public.draft_habits
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "draft_habits_delete_own" on public.draft_habits
  for delete using (auth.uid() = user_id);

-- draft_routines
alter table public.draft_routines enable row level security;

create policy "draft_routines_select_own" on public.draft_routines
  for select using (auth.uid() = user_id);

create policy "draft_routines_insert_own" on public.draft_routines
  for insert with check (auth.uid() = user_id);

create policy "draft_routines_update_own" on public.draft_routines
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "draft_routines_delete_own" on public.draft_routines
  for delete using (auth.uid() = user_id);

-- draft_routine_steps
alter table public.draft_routine_steps enable row level security;

create policy "draft_routine_steps_select_own" on public.draft_routine_steps
  for select using (auth.uid() = user_id);

create policy "draft_routine_steps_insert_own" on public.draft_routine_steps
  for insert with check (auth.uid() = user_id);

create policy "draft_routine_steps_update_own" on public.draft_routine_steps
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "draft_routine_steps_delete_own" on public.draft_routine_steps
  for delete using (auth.uid() = user_id);

-- draft_calendar_events
alter table public.draft_calendar_events enable row level security;

create policy "draft_calendar_events_select_own" on public.draft_calendar_events
  for select using (auth.uid() = user_id);

create policy "draft_calendar_events_insert_own" on public.draft_calendar_events
  for insert with check (auth.uid() = user_id);

create policy "draft_calendar_events_update_own" on public.draft_calendar_events
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "draft_calendar_events_delete_own" on public.draft_calendar_events
  for delete using (auth.uid() = user_id);
