-- =============================================================================
-- Momentum Phase 6: Draft plan tables
-- AI-generated plans live here until the user approves.
-- No production foreign keys for planned entities — temp_id graph only.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- plan_drafts (root holding room per dream/plan session)
-- -----------------------------------------------------------------------------
create table public.plan_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  dream_text text not null,
  dream_category text,
  status public.plan_draft_status not null default 'draft',
  current_step text,
  raw_discovery_answers jsonb,
  raw_ai_payload jsonb,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create trigger plan_drafts_set_updated_at
  before update on public.plan_drafts
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- draft_goals
-- -----------------------------------------------------------------------------
create table public.draft_goals (
  id uuid primary key default gen_random_uuid(),
  draft_id uuid not null references public.plan_drafts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  temp_id text not null,
  parent_temp_id text,
  sort_order integer not null default 0,
  ai_generated boolean not null default true,
  user_edited boolean not null default false,
  status text not null default 'draft',
  raw_ai_payload jsonb,
  title text not null,
  description text,
  proposed_status public.goal_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint draft_goals_draft_temp_id_unique unique (draft_id, temp_id)
);

create trigger draft_goals_set_updated_at
  before update on public.draft_goals
  for each row execute function public.set_updated_at();

create trigger draft_goals_enforce_plan_draft_owner
  before insert or update on public.draft_goals
  for each row execute function public.enforce_user_owns_plan_draft();

-- -----------------------------------------------------------------------------
-- draft_projects (parent_temp_id → draft_goal temp_id)
-- -----------------------------------------------------------------------------
create table public.draft_projects (
  id uuid primary key default gen_random_uuid(),
  draft_id uuid not null references public.plan_drafts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  temp_id text not null,
  parent_temp_id text not null,
  sort_order integer not null default 0,
  ai_generated boolean not null default true,
  user_edited boolean not null default false,
  status text not null default 'draft',
  raw_ai_payload jsonb,
  title text not null,
  description text,
  proposed_status public.project_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint draft_projects_draft_temp_id_unique unique (draft_id, temp_id)
);

create trigger draft_projects_set_updated_at
  before update on public.draft_projects
  for each row execute function public.set_updated_at();

create trigger draft_projects_enforce_plan_draft_owner
  before insert or update on public.draft_projects
  for each row execute function public.enforce_user_owns_plan_draft();

create trigger draft_projects_enforce_parent_goal
  before insert or update on public.draft_projects
  for each row execute function public.enforce_draft_parent_is_goal();

-- -----------------------------------------------------------------------------
-- draft_milestones (parent_temp_id → draft_project temp_id)
-- -----------------------------------------------------------------------------
create table public.draft_milestones (
  id uuid primary key default gen_random_uuid(),
  draft_id uuid not null references public.plan_drafts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  temp_id text not null,
  parent_temp_id text not null,
  sort_order integer not null default 0,
  ai_generated boolean not null default true,
  user_edited boolean not null default false,
  status text not null default 'draft',
  raw_ai_payload jsonb,
  title text not null,
  description text,
  milestone_type public.milestone_type not null default 'checkbox',
  proposed_status public.milestone_status not null default 'not_started',
  start_value numeric,
  current_value numeric,
  target_value numeric,
  unit text,
  weight numeric not null default 1,
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint draft_milestones_draft_temp_id_unique unique (draft_id, temp_id),
  constraint draft_milestones_weight_positive check (weight > 0)
);

create trigger draft_milestones_set_updated_at
  before update on public.draft_milestones
  for each row execute function public.set_updated_at();

create trigger draft_milestones_enforce_plan_draft_owner
  before insert or update on public.draft_milestones
  for each row execute function public.enforce_user_owns_plan_draft();

create trigger draft_milestones_enforce_parent_project
  before insert or update on public.draft_milestones
  for each row execute function public.enforce_draft_parent_is_project();

-- -----------------------------------------------------------------------------
-- draft_tasks (optional goal/project/milestone temp_id links)
-- -----------------------------------------------------------------------------
create table public.draft_tasks (
  id uuid primary key default gen_random_uuid(),
  draft_id uuid not null references public.plan_drafts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  temp_id text not null,
  parent_temp_id text,
  sort_order integer not null default 0,
  ai_generated boolean not null default true,
  user_edited boolean not null default false,
  status text not null default 'draft',
  raw_ai_payload jsonb,
  title text not null,
  description text,
  proposed_status public.task_status not null default 'inbox',
  priority public.task_priority not null default 'medium',
  goal_temp_id text,
  project_temp_id text,
  milestone_temp_id text,
  estimated_minutes integer,
  scheduled_for date,
  due_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint draft_tasks_draft_temp_id_unique unique (draft_id, temp_id),
  constraint draft_tasks_estimated_minutes_positive check (
    estimated_minutes is null or estimated_minutes > 0
  )
);

create trigger draft_tasks_set_updated_at
  before update on public.draft_tasks
  for each row execute function public.set_updated_at();

create trigger draft_tasks_enforce_plan_draft_owner
  before insert or update on public.draft_tasks
  for each row execute function public.enforce_user_owns_plan_draft();

create trigger draft_tasks_enforce_temp_refs
  before insert or update on public.draft_tasks
  for each row execute function public.enforce_draft_task_temp_refs();

-- -----------------------------------------------------------------------------
-- draft_habits (optional goal/project temp_id links; momentum only when approved)
-- -----------------------------------------------------------------------------
create table public.draft_habits (
  id uuid primary key default gen_random_uuid(),
  draft_id uuid not null references public.plan_drafts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  temp_id text not null,
  parent_temp_id text,
  sort_order integer not null default 0,
  ai_generated boolean not null default true,
  user_edited boolean not null default false,
  status text not null default 'draft',
  raw_ai_payload jsonb,
  title text not null,
  description text,
  frequency public.habit_frequency not null default 'daily',
  goal_temp_id text,
  project_temp_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint draft_habits_draft_temp_id_unique unique (draft_id, temp_id)
);

create trigger draft_habits_set_updated_at
  before update on public.draft_habits
  for each row execute function public.set_updated_at();

create trigger draft_habits_enforce_plan_draft_owner
  before insert or update on public.draft_habits
  for each row execute function public.enforce_user_owns_plan_draft();

create trigger draft_habits_enforce_temp_refs
  before insert or update on public.draft_habits
  for each row execute function public.enforce_draft_habit_temp_refs();

-- -----------------------------------------------------------------------------
-- draft_routines
-- -----------------------------------------------------------------------------
create table public.draft_routines (
  id uuid primary key default gen_random_uuid(),
  draft_id uuid not null references public.plan_drafts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  temp_id text not null,
  parent_temp_id text,
  sort_order integer not null default 0,
  ai_generated boolean not null default true,
  user_edited boolean not null default false,
  status text not null default 'draft',
  raw_ai_payload jsonb,
  title text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint draft_routines_draft_temp_id_unique unique (draft_id, temp_id)
);

create trigger draft_routines_set_updated_at
  before update on public.draft_routines
  for each row execute function public.set_updated_at();

create trigger draft_routines_enforce_plan_draft_owner
  before insert or update on public.draft_routines
  for each row execute function public.enforce_user_owns_plan_draft();

-- -----------------------------------------------------------------------------
-- draft_routine_steps (parent_temp_id → draft_routine temp_id)
-- -----------------------------------------------------------------------------
create table public.draft_routine_steps (
  id uuid primary key default gen_random_uuid(),
  draft_id uuid not null references public.plan_drafts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  temp_id text not null,
  parent_temp_id text not null,
  sort_order integer not null default 0,
  ai_generated boolean not null default true,
  user_edited boolean not null default false,
  status text not null default 'draft',
  raw_ai_payload jsonb,
  title text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint draft_routine_steps_draft_temp_id_unique unique (draft_id, temp_id)
);

create trigger draft_routine_steps_set_updated_at
  before update on public.draft_routine_steps
  for each row execute function public.set_updated_at();

create trigger draft_routine_steps_enforce_plan_draft_owner
  before insert or update on public.draft_routine_steps
  for each row execute function public.enforce_user_owns_plan_draft();

create trigger draft_routine_steps_enforce_parent_routine
  before insert or update on public.draft_routine_steps
  for each row execute function public.enforce_draft_parent_is_routine();

-- -----------------------------------------------------------------------------
-- draft_calendar_events (task/habit/routine temp_id or standalone event)
-- -----------------------------------------------------------------------------
create table public.draft_calendar_events (
  id uuid primary key default gen_random_uuid(),
  draft_id uuid not null references public.plan_drafts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  temp_id text not null,
  parent_temp_id text,
  sort_order integer not null default 0,
  ai_generated boolean not null default true,
  user_edited boolean not null default false,
  status text not null default 'draft',
  raw_ai_payload jsonb,
  title text not null,
  notes text,
  event_type public.calendar_event_type not null default 'event',
  start_at timestamptz not null,
  end_at timestamptz,
  all_day boolean not null default false,
  task_temp_id text,
  habit_temp_id text,
  routine_temp_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint draft_calendar_events_draft_temp_id_unique unique (draft_id, temp_id),
  constraint draft_calendar_events_end_after_start check (
    end_at is null or end_at >= start_at
  )
);

create trigger draft_calendar_events_set_updated_at
  before update on public.draft_calendar_events
  for each row execute function public.set_updated_at();

create trigger draft_calendar_events_enforce_plan_draft_owner
  before insert or update on public.draft_calendar_events
  for each row execute function public.enforce_user_owns_plan_draft();

create trigger draft_calendar_events_enforce_reference
  before insert or update on public.draft_calendar_events
  for each row execute function public.enforce_draft_calendar_event_reference();

-- =============================================================================
-- Indexes
-- =============================================================================

-- plan_drafts
create index plan_drafts_user_id_idx on public.plan_drafts (user_id);
create index plan_drafts_status_idx on public.plan_drafts (status);
create index plan_drafts_deleted_at_idx on public.plan_drafts (deleted_at) where deleted_at is null;

-- draft_goals
create index draft_goals_user_id_idx on public.draft_goals (user_id);
create index draft_goals_draft_id_idx on public.draft_goals (draft_id);
create index draft_goals_temp_id_idx on public.draft_goals (temp_id);
create index draft_goals_parent_temp_id_idx on public.draft_goals (parent_temp_id);
create index draft_goals_status_idx on public.draft_goals (status);
create index draft_goals_deleted_at_idx on public.draft_goals (deleted_at) where deleted_at is null;
create index draft_goals_sort_order_idx on public.draft_goals (sort_order);

-- draft_projects
create index draft_projects_user_id_idx on public.draft_projects (user_id);
create index draft_projects_draft_id_idx on public.draft_projects (draft_id);
create index draft_projects_temp_id_idx on public.draft_projects (temp_id);
create index draft_projects_parent_temp_id_idx on public.draft_projects (parent_temp_id);
create index draft_projects_status_idx on public.draft_projects (status);
create index draft_projects_deleted_at_idx on public.draft_projects (deleted_at) where deleted_at is null;
create index draft_projects_sort_order_idx on public.draft_projects (sort_order);

-- draft_milestones
create index draft_milestones_user_id_idx on public.draft_milestones (user_id);
create index draft_milestones_draft_id_idx on public.draft_milestones (draft_id);
create index draft_milestones_temp_id_idx on public.draft_milestones (temp_id);
create index draft_milestones_parent_temp_id_idx on public.draft_milestones (parent_temp_id);
create index draft_milestones_status_idx on public.draft_milestones (status);
create index draft_milestones_deleted_at_idx on public.draft_milestones (deleted_at) where deleted_at is null;
create index draft_milestones_sort_order_idx on public.draft_milestones (sort_order);

-- draft_tasks
create index draft_tasks_user_id_idx on public.draft_tasks (user_id);
create index draft_tasks_draft_id_idx on public.draft_tasks (draft_id);
create index draft_tasks_temp_id_idx on public.draft_tasks (temp_id);
create index draft_tasks_parent_temp_id_idx on public.draft_tasks (parent_temp_id);
create index draft_tasks_goal_temp_id_idx on public.draft_tasks (goal_temp_id);
create index draft_tasks_project_temp_id_idx on public.draft_tasks (project_temp_id);
create index draft_tasks_milestone_temp_id_idx on public.draft_tasks (milestone_temp_id);
create index draft_tasks_status_idx on public.draft_tasks (status);
create index draft_tasks_deleted_at_idx on public.draft_tasks (deleted_at) where deleted_at is null;
create index draft_tasks_sort_order_idx on public.draft_tasks (sort_order);
create index draft_tasks_scheduled_for_idx on public.draft_tasks (scheduled_for);
create index draft_tasks_due_at_idx on public.draft_tasks (due_at);

-- draft_habits
create index draft_habits_user_id_idx on public.draft_habits (user_id);
create index draft_habits_draft_id_idx on public.draft_habits (draft_id);
create index draft_habits_temp_id_idx on public.draft_habits (temp_id);
create index draft_habits_parent_temp_id_idx on public.draft_habits (parent_temp_id);
create index draft_habits_goal_temp_id_idx on public.draft_habits (goal_temp_id);
create index draft_habits_project_temp_id_idx on public.draft_habits (project_temp_id);
create index draft_habits_status_idx on public.draft_habits (status);
create index draft_habits_deleted_at_idx on public.draft_habits (deleted_at) where deleted_at is null;
create index draft_habits_sort_order_idx on public.draft_habits (sort_order);

-- draft_routines
create index draft_routines_user_id_idx on public.draft_routines (user_id);
create index draft_routines_draft_id_idx on public.draft_routines (draft_id);
create index draft_routines_temp_id_idx on public.draft_routines (temp_id);
create index draft_routines_parent_temp_id_idx on public.draft_routines (parent_temp_id);
create index draft_routines_status_idx on public.draft_routines (status);
create index draft_routines_deleted_at_idx on public.draft_routines (deleted_at) where deleted_at is null;
create index draft_routines_sort_order_idx on public.draft_routines (sort_order);

-- draft_routine_steps
create index draft_routine_steps_user_id_idx on public.draft_routine_steps (user_id);
create index draft_routine_steps_draft_id_idx on public.draft_routine_steps (draft_id);
create index draft_routine_steps_temp_id_idx on public.draft_routine_steps (temp_id);
create index draft_routine_steps_parent_temp_id_idx on public.draft_routine_steps (parent_temp_id);
create index draft_routine_steps_status_idx on public.draft_routine_steps (status);
create index draft_routine_steps_deleted_at_idx on public.draft_routine_steps (deleted_at) where deleted_at is null;
create index draft_routine_steps_sort_order_idx on public.draft_routine_steps (sort_order);

-- draft_calendar_events
create index draft_calendar_events_user_id_idx on public.draft_calendar_events (user_id);
create index draft_calendar_events_draft_id_idx on public.draft_calendar_events (draft_id);
create index draft_calendar_events_temp_id_idx on public.draft_calendar_events (temp_id);
create index draft_calendar_events_parent_temp_id_idx on public.draft_calendar_events (parent_temp_id);
create index draft_calendar_events_task_temp_id_idx on public.draft_calendar_events (task_temp_id);
create index draft_calendar_events_habit_temp_id_idx on public.draft_calendar_events (habit_temp_id);
create index draft_calendar_events_routine_temp_id_idx on public.draft_calendar_events (routine_temp_id);
create index draft_calendar_events_status_idx on public.draft_calendar_events (status);
create index draft_calendar_events_deleted_at_idx on public.draft_calendar_events (deleted_at) where deleted_at is null;
create index draft_calendar_events_sort_order_idx on public.draft_calendar_events (sort_order);
create index draft_calendar_events_start_at_idx on public.draft_calendar_events (start_at);
