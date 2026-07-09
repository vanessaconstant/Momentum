-- =============================================================================
-- Momentum Phase 5: Production tables
-- Approved user data only. No draft/AI plan tables in this phase.
-- Progress is derived from milestones in application logic — not stored on goals.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- goals
-- -----------------------------------------------------------------------------
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text,
  status public.goal_status not null default 'active',
  sort_order integer not null default 0,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create trigger goals_set_updated_at
  before update on public.goals
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- projects (belong to goals)
-- -----------------------------------------------------------------------------
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  goal_id uuid not null references public.goals (id) on delete cascade,
  title text not null,
  description text,
  status public.project_status not null default 'active',
  sort_order integer not null default 0,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

create trigger projects_enforce_goal_owner
  before insert or update on public.projects
  for each row execute function public.enforce_user_owns_goal();

-- -----------------------------------------------------------------------------
-- milestones (belong to projects; drive goal/project progress)
-- -----------------------------------------------------------------------------
create table public.milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  title text not null,
  description text,
  milestone_type public.milestone_type not null default 'checkbox',
  status public.milestone_status not null default 'not_started',
  start_value numeric,
  current_value numeric,
  target_value numeric,
  unit text,
  weight numeric not null default 1,
  due_date date,
  completed_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint milestones_weight_positive check (weight > 0)
);

create trigger milestones_set_updated_at
  before update on public.milestones
  for each row execute function public.set_updated_at();

create trigger milestones_enforce_project_owner
  before insert or update on public.milestones
  for each row execute function public.enforce_user_owns_project();

-- -----------------------------------------------------------------------------
-- tasks (standalone OR linked to goal/project/milestone)
-- -----------------------------------------------------------------------------
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text,
  status public.task_status not null default 'inbox',
  priority public.task_priority not null default 'medium',
  goal_id uuid references public.goals (id) on delete set null,
  project_id uuid references public.projects (id) on delete set null,
  milestone_id uuid references public.milestones (id) on delete set null,
  estimated_minutes integer,
  scheduled_for date,
  due_at timestamptz,
  completed_at timestamptz,
  moved_from_date date,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint tasks_estimated_minutes_positive check (
    estimated_minutes is null or estimated_minutes > 0
  )
);

create trigger tasks_set_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

create trigger tasks_enforce_goal_owner
  before insert or update on public.tasks
  for each row
  when (new.goal_id is not null)
  execute function public.enforce_user_owns_goal();

create trigger tasks_enforce_project_owner
  before insert or update on public.tasks
  for each row
  when (new.project_id is not null)
  execute function public.enforce_user_owns_project();

create trigger tasks_enforce_milestone_owner
  before insert or update on public.tasks
  for each row
  when (new.milestone_id is not null)
  execute function public.enforce_user_owns_milestone();

create trigger tasks_enforce_milestone_project
  before insert or update on public.tasks
  for each row execute function public.enforce_task_milestone_project();

-- -----------------------------------------------------------------------------
-- habits (momentum/streaks only — do not affect goal progress percentage)
-- Completion history table deferred to a future migration.
-- -----------------------------------------------------------------------------
create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text,
  frequency public.habit_frequency not null default 'daily',
  goal_id uuid references public.goals (id) on delete set null,
  project_id uuid references public.projects (id) on delete set null,
  current_streak integer not null default 0,
  best_streak integer not null default 0,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint habits_streak_non_negative check (current_streak >= 0 and best_streak >= 0)
);

create trigger habits_set_updated_at
  before update on public.habits
  for each row execute function public.set_updated_at();

create trigger habits_enforce_goal_owner
  before insert or update on public.habits
  for each row
  when (new.goal_id is not null)
  execute function public.enforce_user_owns_goal();

create trigger habits_enforce_project_owner
  before insert or update on public.habits
  for each row
  when (new.project_id is not null)
  execute function public.enforce_user_owns_project();

-- -----------------------------------------------------------------------------
-- routines and routine_steps
-- -----------------------------------------------------------------------------
create table public.routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create trigger routines_set_updated_at
  before update on public.routines
  for each row execute function public.set_updated_at();

create table public.routine_steps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  routine_id uuid not null references public.routines (id) on delete cascade,
  title text not null,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create trigger routine_steps_set_updated_at
  before update on public.routine_steps
  for each row execute function public.set_updated_at();

create trigger routine_steps_enforce_routine_owner
  before insert or update on public.routine_steps
  for each row execute function public.enforce_user_owns_routine();

-- -----------------------------------------------------------------------------
-- calendar_events
-- -----------------------------------------------------------------------------
create table public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  notes text,
  event_type public.calendar_event_type not null default 'event',
  start_at timestamptz not null,
  end_at timestamptz,
  all_day boolean not null default false,
  task_id uuid references public.tasks (id) on delete set null,
  habit_id uuid references public.habits (id) on delete set null,
  routine_id uuid references public.routines (id) on delete set null,
  moved_from_start_at timestamptz,
  moved_from_end_at timestamptz,
  rescheduled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint calendar_events_end_after_start check (
    end_at is null or end_at >= start_at
  )
);

create trigger calendar_events_set_updated_at
  before update on public.calendar_events
  for each row execute function public.set_updated_at();

create trigger calendar_events_enforce_reference
  before insert or update on public.calendar_events
  for each row execute function public.enforce_calendar_event_reference();

create trigger calendar_events_enforce_task_owner
  before insert or update on public.calendar_events
  for each row
  when (new.task_id is not null)
  execute function public.enforce_user_owns_task();

create trigger calendar_events_enforce_habit_owner
  before insert or update on public.calendar_events
  for each row
  when (new.habit_id is not null)
  execute function public.enforce_user_owns_habit();

create trigger calendar_events_enforce_routine_owner
  before insert or update on public.calendar_events
  for each row
  when (new.routine_id is not null)
  execute function public.enforce_user_owns_routine();

-- -----------------------------------------------------------------------------
-- notes
-- -----------------------------------------------------------------------------
create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  body text,
  visibility public.note_visibility not null default 'private',
  goal_id uuid references public.goals (id) on delete set null,
  project_id uuid references public.projects (id) on delete set null,
  milestone_id uuid references public.milestones (id) on delete set null,
  task_id uuid references public.tasks (id) on delete set null,
  habit_id uuid references public.habits (id) on delete set null,
  routine_id uuid references public.routines (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create trigger notes_set_updated_at
  before update on public.notes
  for each row execute function public.set_updated_at();

create trigger notes_enforce_goal_owner
  before insert or update on public.notes
  for each row
  when (new.goal_id is not null)
  execute function public.enforce_user_owns_goal();

create trigger notes_enforce_project_owner
  before insert or update on public.notes
  for each row
  when (new.project_id is not null)
  execute function public.enforce_user_owns_project();

create trigger notes_enforce_milestone_owner
  before insert or update on public.notes
  for each row
  when (new.milestone_id is not null)
  execute function public.enforce_user_owns_milestone();

create trigger notes_enforce_task_owner
  before insert or update on public.notes
  for each row
  when (new.task_id is not null)
  execute function public.enforce_user_owns_task();

create trigger notes_enforce_habit_owner
  before insert or update on public.notes
  for each row
  when (new.habit_id is not null)
  execute function public.enforce_user_owns_habit();

create trigger notes_enforce_routine_owner
  before insert or update on public.notes
  for each row
  when (new.routine_id is not null)
  execute function public.enforce_user_owns_routine();

-- -----------------------------------------------------------------------------
-- file_assets
-- -----------------------------------------------------------------------------
create table public.file_assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  storage_path text not null,
  mime_type text,
  size_bytes bigint,
  goal_id uuid references public.goals (id) on delete set null,
  project_id uuid references public.projects (id) on delete set null,
  milestone_id uuid references public.milestones (id) on delete set null,
  task_id uuid references public.tasks (id) on delete set null,
  note_id uuid references public.notes (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint file_assets_size_non_negative check (size_bytes is null or size_bytes >= 0)
);

create trigger file_assets_set_updated_at
  before update on public.file_assets
  for each row execute function public.set_updated_at();

create trigger file_assets_enforce_goal_owner
  before insert or update on public.file_assets
  for each row
  when (new.goal_id is not null)
  execute function public.enforce_user_owns_goal();

create trigger file_assets_enforce_project_owner
  before insert or update on public.file_assets
  for each row
  when (new.project_id is not null)
  execute function public.enforce_user_owns_project();

create trigger file_assets_enforce_milestone_owner
  before insert or update on public.file_assets
  for each row
  when (new.milestone_id is not null)
  execute function public.enforce_user_owns_milestone();

create trigger file_assets_enforce_task_owner
  before insert or update on public.file_assets
  for each row
  when (new.task_id is not null)
  execute function public.enforce_user_owns_task();

create trigger file_assets_enforce_note_owner
  before insert or update on public.file_assets
  for each row
  when (new.note_id is not null)
  execute function public.enforce_user_owns_note();

-- -----------------------------------------------------------------------------
-- activity_log (append-oriented audit trail)
-- -----------------------------------------------------------------------------
create table public.activity_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  activity_type public.activity_type not null,
  resource_type text not null,
  resource_id uuid,
  description text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create trigger activity_log_set_updated_at
  before update on public.activity_log
  for each row execute function public.set_updated_at();

-- =============================================================================
-- Indexes
-- =============================================================================

-- goals
create index goals_user_id_idx on public.goals (user_id);
create index goals_deleted_at_idx on public.goals (deleted_at) where deleted_at is null;
create index goals_status_idx on public.goals (status);
create index goals_sort_order_idx on public.goals (sort_order);

-- projects
create index projects_user_id_idx on public.projects (user_id);
create index projects_goal_id_idx on public.projects (goal_id);
create index projects_deleted_at_idx on public.projects (deleted_at) where deleted_at is null;
create index projects_status_idx on public.projects (status);
create index projects_sort_order_idx on public.projects (sort_order);

-- milestones
create index milestones_user_id_idx on public.milestones (user_id);
create index milestones_project_id_idx on public.milestones (project_id);
create index milestones_deleted_at_idx on public.milestones (deleted_at) where deleted_at is null;
create index milestones_status_idx on public.milestones (status);
create index milestones_due_date_idx on public.milestones (due_date);
create index milestones_sort_order_idx on public.milestones (sort_order);

-- tasks
create index tasks_user_id_idx on public.tasks (user_id);
create index tasks_goal_id_idx on public.tasks (goal_id);
create index tasks_project_id_idx on public.tasks (project_id);
create index tasks_milestone_id_idx on public.tasks (milestone_id);
create index tasks_deleted_at_idx on public.tasks (deleted_at) where deleted_at is null;
create index tasks_status_idx on public.tasks (status);
create index tasks_scheduled_for_idx on public.tasks (scheduled_for);
create index tasks_due_at_idx on public.tasks (due_at);
create index tasks_sort_order_idx on public.tasks (sort_order);

-- habits
create index habits_user_id_idx on public.habits (user_id);
create index habits_goal_id_idx on public.habits (goal_id);
create index habits_project_id_idx on public.habits (project_id);
create index habits_deleted_at_idx on public.habits (deleted_at) where deleted_at is null;
create index habits_sort_order_idx on public.habits (sort_order);

-- routines
create index routines_user_id_idx on public.routines (user_id);
create index routines_deleted_at_idx on public.routines (deleted_at) where deleted_at is null;
create index routines_sort_order_idx on public.routines (sort_order);

-- routine_steps
create index routine_steps_user_id_idx on public.routine_steps (user_id);
create index routine_steps_routine_id_idx on public.routine_steps (routine_id);
create index routine_steps_deleted_at_idx on public.routine_steps (deleted_at) where deleted_at is null;
create index routine_steps_sort_order_idx on public.routine_steps (sort_order);

-- calendar_events
create index calendar_events_user_id_idx on public.calendar_events (user_id);
create index calendar_events_task_id_idx on public.calendar_events (task_id);
create index calendar_events_habit_id_idx on public.calendar_events (habit_id);
create index calendar_events_routine_id_idx on public.calendar_events (routine_id);
create index calendar_events_deleted_at_idx on public.calendar_events (deleted_at) where deleted_at is null;
create index calendar_events_start_at_idx on public.calendar_events (start_at);
create index calendar_events_event_type_idx on public.calendar_events (event_type);

-- notes
create index notes_user_id_idx on public.notes (user_id);
create index notes_goal_id_idx on public.notes (goal_id);
create index notes_project_id_idx on public.notes (project_id);
create index notes_milestone_id_idx on public.notes (milestone_id);
create index notes_task_id_idx on public.notes (task_id);
create index notes_habit_id_idx on public.notes (habit_id);
create index notes_routine_id_idx on public.notes (routine_id);
create index notes_deleted_at_idx on public.notes (deleted_at) where deleted_at is null;

-- file_assets
create index file_assets_user_id_idx on public.file_assets (user_id);
create index file_assets_goal_id_idx on public.file_assets (goal_id);
create index file_assets_project_id_idx on public.file_assets (project_id);
create index file_assets_milestone_id_idx on public.file_assets (milestone_id);
create index file_assets_task_id_idx on public.file_assets (task_id);
create index file_assets_note_id_idx on public.file_assets (note_id);
create index file_assets_deleted_at_idx on public.file_assets (deleted_at) where deleted_at is null;

-- activity_log
create index activity_log_user_id_idx on public.activity_log (user_id);
create index activity_log_activity_type_idx on public.activity_log (activity_type);
create index activity_log_resource_idx on public.activity_log (resource_type, resource_id);
create index activity_log_created_at_idx on public.activity_log (created_at desc);
create index activity_log_deleted_at_idx on public.activity_log (deleted_at) where deleted_at is null;
