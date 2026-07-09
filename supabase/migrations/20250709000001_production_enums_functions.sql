-- =============================================================================
-- Momentum Phase 5: Enums and shared functions
-- =============================================================================

-- Status and type enums
create type public.goal_status as enum ('active', 'paused', 'completed', 'archived');
create type public.project_status as enum ('active', 'paused', 'completed', 'archived');
create type public.milestone_type as enum (
  'checkbox', 'number', 'money', 'weight', 'percentage', 'date', 'count'
);
create type public.milestone_status as enum ('not_started', 'in_progress', 'completed', 'skipped');
create type public.task_status as enum (
  'inbox', 'scheduled', 'in_progress', 'completed', 'moved', 'removed'
);
create type public.task_priority as enum ('low', 'medium', 'high');
create type public.habit_frequency as enum ('daily', 'weekly', 'custom');
create type public.calendar_event_type as enum ('task', 'habit', 'routine', 'event');
create type public.note_visibility as enum ('private');
create type public.activity_type as enum (
  'created', 'updated', 'completed', 'moved', 'rescheduled',
  'deleted', 'restored', 'milestone_updated', 'plan_approved'
);

-- Shared updated_at trigger function (used by all production tables)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Ensures child rows reference entities owned by the same user
create or replace function public.enforce_user_owns_goal()
returns trigger
language plpgsql
as $$
begin
  if not exists (
    select 1 from public.goals
    where id = new.goal_id and user_id = new.user_id and deleted_at is null
  ) then
    raise exception 'goal_id must belong to the same user';
  end if;
  return new;
end;
$$;

create or replace function public.enforce_user_owns_project()
returns trigger
language plpgsql
as $$
begin
  if not exists (
    select 1 from public.projects
    where id = new.project_id and user_id = new.user_id and deleted_at is null
  ) then
    raise exception 'project_id must belong to the same user';
  end if;
  return new;
end;
$$;

create or replace function public.enforce_user_owns_milestone()
returns trigger
language plpgsql
as $$
begin
  if not exists (
    select 1 from public.milestones
    where id = new.milestone_id and user_id = new.user_id and deleted_at is null
  ) then
    raise exception 'milestone_id must belong to the same user';
  end if;
  return new;
end;
$$;

create or replace function public.enforce_user_owns_routine()
returns trigger
language plpgsql
as $$
begin
  if not exists (
    select 1 from public.routines
    where id = new.routine_id and user_id = new.user_id and deleted_at is null
  ) then
    raise exception 'routine_id must belong to the same user';
  end if;
  return new;
end;
$$;

create or replace function public.enforce_user_owns_task()
returns trigger
language plpgsql
as $$
begin
  if not exists (
    select 1 from public.tasks
    where id = new.task_id and user_id = new.user_id and deleted_at is null
  ) then
    raise exception 'task_id must belong to the same user';
  end if;
  return new;
end;
$$;

create or replace function public.enforce_user_owns_habit()
returns trigger
language plpgsql
as $$
begin
  if not exists (
    select 1 from public.habits
    where id = new.habit_id and user_id = new.user_id and deleted_at is null
  ) then
    raise exception 'habit_id must belong to the same user';
  end if;
  return new;
end;
$$;

create or replace function public.enforce_user_owns_note()
returns trigger
language plpgsql
as $$
begin
  if not exists (
    select 1 from public.notes
    where id = new.note_id and user_id = new.user_id and deleted_at is null
  ) then
    raise exception 'note_id must belong to the same user';
  end if;
  return new;
end;
$$;

-- Validates task FK alignment: milestone must belong to the same project when both are set
create or replace function public.enforce_task_milestone_project()
returns trigger
language plpgsql
as $$
declare
  ms_project_id uuid;
begin
  if new.milestone_id is not null then
    select project_id into ms_project_id
    from public.milestones
    where id = new.milestone_id and user_id = new.user_id;

    if ms_project_id is null then
      raise exception 'milestone_id must belong to the same user';
    end if;

    if new.project_id is not null and new.project_id != ms_project_id then
      raise exception 'task project_id must match milestone project_id';
    end if;

    new.project_id := coalesce(new.project_id, ms_project_id);
  end if;

  return new;
end;
$$;

-- Calendar events: at most one entity reference (task, habit, or routine)
create or replace function public.enforce_calendar_event_reference()
returns trigger
language plpgsql
as $$
declare
  ref_count integer;
begin
  ref_count := (
    (case when new.task_id is not null then 1 else 0 end) +
    (case when new.habit_id is not null then 1 else 0 end) +
    (case when new.routine_id is not null then 1 else 0 end)
  );

  if ref_count > 1 then
    raise exception 'calendar_event can reference at most one of task_id, habit_id, routine_id';
  end if;

  if new.event_type = 'task' and new.task_id is null then
    raise exception 'event_type task requires task_id';
  end if;

  if new.event_type = 'habit' and new.habit_id is null then
    raise exception 'event_type habit requires habit_id';
  end if;

  if new.event_type = 'routine' and new.routine_id is null then
    raise exception 'event_type routine requires routine_id';
  end if;

  if new.event_type = 'event' and ref_count > 0 then
    raise exception 'standalone event must not reference task_id, habit_id, or routine_id';
  end if;

  return new;
end;
$$;
