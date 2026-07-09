-- =============================================================================
-- Momentum Phase 6: Draft plan enums and validation functions
-- Holding room for AI-generated plans before user approval.
-- Draft tables never reference production rows for planned entities.
-- =============================================================================

create type public.plan_draft_status as enum (
  'draft', 'reviewing', 'approved', 'rejected', 'archived'
);

-- Ensures child draft rows belong to a plan_draft owned by the same user
create or replace function public.enforce_user_owns_plan_draft()
returns trigger
language plpgsql
as $$
begin
  if not exists (
    select 1 from public.plan_drafts
    where id = new.draft_id and user_id = new.user_id and deleted_at is null
  ) then
    raise exception 'draft_id must belong to the same user';
  end if;
  return new;
end;
$$;

-- Validates parent_temp_id points to a draft_goal in the same draft
create or replace function public.enforce_draft_parent_is_goal()
returns trigger
language plpgsql
as $$
begin
  if new.parent_temp_id is not null and not exists (
    select 1 from public.draft_goals
    where draft_id = new.draft_id
      and temp_id = new.parent_temp_id
      and deleted_at is null
  ) then
    raise exception 'parent_temp_id must reference a draft_goal temp_id in the same draft';
  end if;
  return new;
end;
$$;

-- Validates parent_temp_id points to a draft_project in the same draft
create or replace function public.enforce_draft_parent_is_project()
returns trigger
language plpgsql
as $$
begin
  if new.parent_temp_id is not null and not exists (
    select 1 from public.draft_projects
    where draft_id = new.draft_id
      and temp_id = new.parent_temp_id
      and deleted_at is null
  ) then
    raise exception 'parent_temp_id must reference a draft_project temp_id in the same draft';
  end if;
  return new;
end;
$$;

-- Validates parent_temp_id points to a draft_routine in the same draft
create or replace function public.enforce_draft_parent_is_routine()
returns trigger
language plpgsql
as $$
begin
  if new.parent_temp_id is not null and not exists (
    select 1 from public.draft_routines
    where draft_id = new.draft_id
      and temp_id = new.parent_temp_id
      and deleted_at is null
  ) then
    raise exception 'parent_temp_id must reference a draft_routine temp_id in the same draft';
  end if;
  return new;
end;
$$;

-- Validates optional draft task temp_id references within the same draft
create or replace function public.enforce_draft_task_temp_refs()
returns trigger
language plpgsql
as $$
begin
  if new.goal_temp_id is not null and not exists (
    select 1 from public.draft_goals
    where draft_id = new.draft_id
      and temp_id = new.goal_temp_id
      and deleted_at is null
  ) then
    raise exception 'goal_temp_id must reference a draft_goal temp_id in the same draft';
  end if;

  if new.project_temp_id is not null and not exists (
    select 1 from public.draft_projects
    where draft_id = new.draft_id
      and temp_id = new.project_temp_id
      and deleted_at is null
  ) then
    raise exception 'project_temp_id must reference a draft_project temp_id in the same draft';
  end if;

  if new.milestone_temp_id is not null and not exists (
    select 1 from public.draft_milestones
    where draft_id = new.draft_id
      and temp_id = new.milestone_temp_id
      and deleted_at is null
  ) then
    raise exception 'milestone_temp_id must reference a draft_milestone temp_id in the same draft';
  end if;

  return new;
end;
$$;

-- Validates optional draft habit temp_id references within the same draft
create or replace function public.enforce_draft_habit_temp_refs()
returns trigger
language plpgsql
as $$
begin
  if new.goal_temp_id is not null and not exists (
    select 1 from public.draft_goals
    where draft_id = new.draft_id
      and temp_id = new.goal_temp_id
      and deleted_at is null
  ) then
    raise exception 'goal_temp_id must reference a draft_goal temp_id in the same draft';
  end if;

  if new.project_temp_id is not null and not exists (
    select 1 from public.draft_projects
    where draft_id = new.draft_id
      and temp_id = new.project_temp_id
      and deleted_at is null
  ) then
    raise exception 'project_temp_id must reference a draft_project temp_id in the same draft';
  end if;

  return new;
end;
$$;

-- Draft calendar events: at most one entity temp reference; type must match
create or replace function public.enforce_draft_calendar_event_reference()
returns trigger
language plpgsql
as $$
declare
  ref_count integer;
begin
  ref_count := (
    (case when new.task_temp_id is not null then 1 else 0 end) +
    (case when new.habit_temp_id is not null then 1 else 0 end) +
    (case when new.routine_temp_id is not null then 1 else 0 end)
  );

  if ref_count > 1 then
    raise exception 'draft_calendar_event can reference at most one of task_temp_id, habit_temp_id, routine_temp_id';
  end if;

  if new.event_type = 'task' and new.task_temp_id is null then
    raise exception 'event_type task requires task_temp_id';
  end if;

  if new.event_type = 'habit' and new.habit_temp_id is null then
    raise exception 'event_type habit requires habit_temp_id';
  end if;

  if new.event_type = 'routine' and new.routine_temp_id is null then
    raise exception 'event_type routine requires routine_temp_id';
  end if;

  if new.event_type = 'event' and ref_count > 0 then
    raise exception 'standalone event must not reference task_temp_id, habit_temp_id, or routine_temp_id';
  end if;

  if new.task_temp_id is not null and not exists (
    select 1 from public.draft_tasks
    where draft_id = new.draft_id
      and temp_id = new.task_temp_id
      and deleted_at is null
  ) then
    raise exception 'task_temp_id must reference a draft_task temp_id in the same draft';
  end if;

  if new.habit_temp_id is not null and not exists (
    select 1 from public.draft_habits
    where draft_id = new.draft_id
      and temp_id = new.habit_temp_id
      and deleted_at is null
  ) then
    raise exception 'habit_temp_id must reference a draft_habit temp_id in the same draft';
  end if;

  if new.routine_temp_id is not null and not exists (
    select 1 from public.draft_routines
    where draft_id = new.draft_id
      and temp_id = new.routine_temp_id
      and deleted_at is null
  ) then
    raise exception 'routine_temp_id must reference a draft_routine temp_id in the same draft';
  end if;

  return new;
end;
$$;
