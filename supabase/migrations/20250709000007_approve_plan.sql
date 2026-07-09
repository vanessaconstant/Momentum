-- =============================================================================
-- Momentum Phase 13: Plan approval transaction + draft→production lineage map
-- Mobile app calls approve-plan Edge Function → RPC runs atomic promotion.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- draft_entity_type
-- -----------------------------------------------------------------------------
create type public.draft_entity_type as enum (
  'goal',
  'project',
  'milestone',
  'task',
  'habit',
  'routine',
  'routine_step',
  'calendar_event'
);

-- -----------------------------------------------------------------------------
-- draft_to_production_map (permanent lineage: draft temp_id → production uuid)
-- -----------------------------------------------------------------------------
create table public.draft_to_production_map (
  id uuid primary key default gen_random_uuid(),
  draft_id uuid not null references public.plan_drafts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  entity_type public.draft_entity_type not null,
  temp_id text not null,
  production_id uuid not null,
  created_at timestamptz not null default now(),
  constraint draft_to_production_map_draft_entity_temp_unique
    unique (draft_id, entity_type, temp_id),
  constraint draft_to_production_map_draft_production_unique
    unique (draft_id, entity_type, production_id)
);

create index draft_to_production_map_draft_id_idx
  on public.draft_to_production_map (draft_id);

create index draft_to_production_map_user_id_idx
  on public.draft_to_production_map (user_id);

create index draft_to_production_map_production_id_idx
  on public.draft_to_production_map (production_id);

-- -----------------------------------------------------------------------------
-- RLS: users read their own lineage rows
-- -----------------------------------------------------------------------------
alter table public.draft_to_production_map enable row level security;

create policy "draft_to_production_map_select_own"
  on public.draft_to_production_map
  for select
  using (auth.uid() = user_id);

-- Inserts happen inside SECURITY DEFINER approve_plan_transaction only.

-- -----------------------------------------------------------------------------
-- approve_plan_transaction
-- Promotes one reviewed draft into production inside a single DB transaction.
-- -----------------------------------------------------------------------------
create or replace function public.approve_plan_transaction(p_draft_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_draft public.plan_drafts%rowtype;
  v_goal_id uuid;
  v_primary_goal_id uuid;
  v_production_id uuid;
  v_project_count integer := 0;
  v_milestone_count integer := 0;
  v_task_count integer := 0;
  rec record;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'UNAUTHORIZED' using errcode = 'P0001';
  end if;

  select *
  into v_draft
  from public.plan_drafts
  where id = p_draft_id
    and user_id = v_user_id
    and deleted_at is null
  for update;

  if not found then
    raise exception 'DRAFT_NOT_FOUND' using errcode = 'P0001';
  end if;

  if v_draft.status = 'approved' then
    raise exception 'ALREADY_APPROVED' using errcode = 'P0001';
  end if;

  if exists (
    select 1
    from public.draft_to_production_map
    where draft_id = p_draft_id
  ) then
    raise exception 'ALREADY_APPROVED' using errcode = 'P0001';
  end if;

  if v_draft.current_step is distinct from 'review_ready' then
    raise exception 'DRAFT_NOT_READY' using errcode = 'P0001';
  end if;

  if not exists (
    select 1
    from public.draft_goals
    where draft_id = p_draft_id
      and user_id = v_user_id
      and deleted_at is null
  ) then
    raise exception 'MISSING_GOAL' using errcode = 'P0001';
  end if;

  create temp table _temp_production_map (
    entity_type public.draft_entity_type not null,
    temp_id text not null,
    production_id uuid not null,
    primary key (entity_type, temp_id)
  ) on commit drop;

  -- 1. Goals
  for rec in
    select *
    from public.draft_goals
    where draft_id = p_draft_id
      and user_id = v_user_id
      and deleted_at is null
    order by sort_order, created_at
  loop
    insert into public.goals (
      user_id, title, description, status, sort_order
    ) values (
      v_user_id, rec.title, rec.description, rec.proposed_status, rec.sort_order
    )
    returning id into v_production_id;

    insert into _temp_production_map (entity_type, temp_id, production_id)
    values ('goal', rec.temp_id, v_production_id);

    insert into public.draft_to_production_map (
      draft_id, user_id, entity_type, temp_id, production_id
    ) values (
      p_draft_id, v_user_id, 'goal', rec.temp_id, v_production_id
    );

    if v_primary_goal_id is null then
      v_primary_goal_id := v_production_id;
    end if;
  end loop;

  v_goal_id := v_primary_goal_id;

  -- 2. Projects
  for rec in
    select *
    from public.draft_projects
    where draft_id = p_draft_id
      and user_id = v_user_id
      and deleted_at is null
    order by sort_order, created_at
  loop
    select production_id into v_production_id
    from _temp_production_map
    where entity_type = 'goal' and temp_id = rec.parent_temp_id;

    if v_production_id is null then
      raise exception 'INVALID_PROJECT_PARENT' using errcode = 'P0001';
    end if;

    insert into public.projects (
      user_id, goal_id, title, description, status, sort_order
    ) values (
      v_user_id, v_production_id, rec.title, rec.description, rec.proposed_status, rec.sort_order
    )
    returning id into v_production_id;

    insert into _temp_production_map (entity_type, temp_id, production_id)
    values ('project', rec.temp_id, v_production_id);

    insert into public.draft_to_production_map (
      draft_id, user_id, entity_type, temp_id, production_id
    ) values (
      p_draft_id, v_user_id, 'project', rec.temp_id, v_production_id
    );

    v_project_count := v_project_count + 1;
  end loop;

  -- 3. Milestones
  for rec in
    select *
    from public.draft_milestones
    where draft_id = p_draft_id
      and user_id = v_user_id
      and deleted_at is null
    order by sort_order, created_at
  loop
    select production_id into v_production_id
    from _temp_production_map
    where entity_type = 'project' and temp_id = rec.parent_temp_id;

    if v_production_id is null then
      raise exception 'INVALID_MILESTONE_PARENT' using errcode = 'P0001';
    end if;

    insert into public.milestones (
      user_id,
      project_id,
      title,
      description,
      milestone_type,
      status,
      start_value,
      current_value,
      target_value,
      unit,
      weight,
      due_date,
      sort_order
    ) values (
      v_user_id,
      v_production_id,
      rec.title,
      rec.description,
      rec.milestone_type,
      rec.proposed_status,
      rec.start_value,
      rec.current_value,
      rec.target_value,
      rec.unit,
      rec.weight,
      rec.due_date,
      rec.sort_order
    )
    returning id into v_production_id;

    insert into _temp_production_map (entity_type, temp_id, production_id)
    values ('milestone', rec.temp_id, v_production_id);

    insert into public.draft_to_production_map (
      draft_id, user_id, entity_type, temp_id, production_id
    ) values (
      p_draft_id, v_user_id, 'milestone', rec.temp_id, v_production_id
    );

    v_milestone_count := v_milestone_count + 1;
  end loop;

  -- 4. Routines (before routine steps)
  for rec in
    select *
    from public.draft_routines
    where draft_id = p_draft_id
      and user_id = v_user_id
      and deleted_at is null
    order by sort_order, created_at
  loop
    insert into public.routines (
      user_id, title, description, sort_order
    ) values (
      v_user_id, rec.title, rec.description, rec.sort_order
    )
    returning id into v_production_id;

    insert into _temp_production_map (entity_type, temp_id, production_id)
    values ('routine', rec.temp_id, v_production_id);

    insert into public.draft_to_production_map (
      draft_id, user_id, entity_type, temp_id, production_id
    ) values (
      p_draft_id, v_user_id, 'routine', rec.temp_id, v_production_id
    );
  end loop;

  -- 5. Routine steps
  for rec in
    select *
    from public.draft_routine_steps
    where draft_id = p_draft_id
      and user_id = v_user_id
      and deleted_at is null
    order by sort_order, created_at
  loop
    select production_id into v_production_id
    from _temp_production_map
    where entity_type = 'routine' and temp_id = rec.parent_temp_id;

    if v_production_id is null then
      raise exception 'INVALID_ROUTINE_STEP_PARENT' using errcode = 'P0001';
    end if;

    insert into public.routine_steps (
      user_id, routine_id, title, description, sort_order
    ) values (
      v_user_id, v_production_id, rec.title, rec.description, rec.sort_order
    )
    returning id into v_production_id;

    insert into _temp_production_map (entity_type, temp_id, production_id)
    values ('routine_step', rec.temp_id, v_production_id);

    insert into public.draft_to_production_map (
      draft_id, user_id, entity_type, temp_id, production_id
    ) values (
      p_draft_id, v_user_id, 'routine_step', rec.temp_id, v_production_id
    );
  end loop;

  -- 6. Tasks
  for rec in
    select *
    from public.draft_tasks
    where draft_id = p_draft_id
      and user_id = v_user_id
      and deleted_at is null
    order by sort_order, created_at
  loop
    insert into public.tasks (
      user_id,
      title,
      description,
      status,
      priority,
      goal_id,
      project_id,
      milestone_id,
      estimated_minutes,
      scheduled_for,
      due_at,
      sort_order
    ) values (
      v_user_id,
      rec.title,
      rec.description,
      rec.proposed_status,
      rec.priority,
      case
        when rec.goal_temp_id is null then null
        else (
          select production_id from _temp_production_map
          where entity_type = 'goal' and temp_id = rec.goal_temp_id
        )
      end,
      case
        when rec.project_temp_id is null then null
        else (
          select production_id from _temp_production_map
          where entity_type = 'project' and temp_id = rec.project_temp_id
        )
      end,
      case
        when rec.milestone_temp_id is null then null
        else (
          select production_id from _temp_production_map
          where entity_type = 'milestone' and temp_id = rec.milestone_temp_id
        )
      end,
      rec.estimated_minutes,
      rec.scheduled_for,
      rec.due_at,
      rec.sort_order
    )
    returning id into v_production_id;

    insert into _temp_production_map (entity_type, temp_id, production_id)
    values ('task', rec.temp_id, v_production_id);

    insert into public.draft_to_production_map (
      draft_id, user_id, entity_type, temp_id, production_id
    ) values (
      p_draft_id, v_user_id, 'task', rec.temp_id, v_production_id
    );

    v_task_count := v_task_count + 1;
  end loop;

  -- 7. Habits
  for rec in
    select *
    from public.draft_habits
    where draft_id = p_draft_id
      and user_id = v_user_id
      and deleted_at is null
    order by sort_order, created_at
  loop
    insert into public.habits (
      user_id,
      title,
      description,
      frequency,
      goal_id,
      project_id,
      sort_order
    ) values (
      v_user_id,
      rec.title,
      rec.description,
      rec.frequency,
      case
        when rec.goal_temp_id is null then null
        else (
          select production_id from _temp_production_map
          where entity_type = 'goal' and temp_id = rec.goal_temp_id
        )
      end,
      case
        when rec.project_temp_id is null then null
        else (
          select production_id from _temp_production_map
          where entity_type = 'project' and temp_id = rec.project_temp_id
        )
      end,
      rec.sort_order
    )
    returning id into v_production_id;

    insert into _temp_production_map (entity_type, temp_id, production_id)
    values ('habit', rec.temp_id, v_production_id);

    insert into public.draft_to_production_map (
      draft_id, user_id, entity_type, temp_id, production_id
    ) values (
      p_draft_id, v_user_id, 'habit', rec.temp_id, v_production_id
    );
  end loop;

  -- 8. Calendar events
  for rec in
    select *
    from public.draft_calendar_events
    where draft_id = p_draft_id
      and user_id = v_user_id
      and deleted_at is null
    order by sort_order, created_at
  loop
    insert into public.calendar_events (
      user_id,
      title,
      notes,
      event_type,
      start_at,
      end_at,
      all_day,
      task_id,
      habit_id,
      routine_id
    ) values (
      v_user_id,
      rec.title,
      rec.notes,
      rec.event_type,
      rec.start_at,
      rec.end_at,
      rec.all_day,
      case
        when rec.task_temp_id is null then null
        else (
          select production_id from _temp_production_map
          where entity_type = 'task' and temp_id = rec.task_temp_id
        )
      end,
      case
        when rec.habit_temp_id is null then null
        else (
          select production_id from _temp_production_map
          where entity_type = 'habit' and temp_id = rec.habit_temp_id
        )
      end,
      case
        when rec.routine_temp_id is null then null
        else (
          select production_id from _temp_production_map
          where entity_type = 'routine' and temp_id = rec.routine_temp_id
        )
      end
    )
    returning id into v_production_id;

    insert into _temp_production_map (entity_type, temp_id, production_id)
    values ('calendar_event', rec.temp_id, v_production_id);

    insert into public.draft_to_production_map (
      draft_id, user_id, entity_type, temp_id, production_id
    ) values (
      p_draft_id, v_user_id, 'calendar_event', rec.temp_id, v_production_id
    );
  end loop;

  -- 9. Finalize draft + activity log
  update public.plan_drafts
  set
    status = 'approved',
    approved_at = now()
  where id = p_draft_id
    and user_id = v_user_id;

  insert into public.activity_log (
    user_id,
    activity_type,
    resource_type,
    resource_id,
    description,
    metadata
  ) values (
    v_user_id,
    'plan_approved',
    'plan_draft',
    p_draft_id,
    'User approved AI-generated plan',
    jsonb_build_object(
      'goal_id', v_goal_id,
      'project_count', v_project_count,
      'milestone_count', v_milestone_count,
      'task_count', v_task_count
    )
  );

  return jsonb_build_object(
    'success', true,
    'goal_id', v_goal_id,
    'project_count', v_project_count,
    'milestone_count', v_milestone_count,
    'task_count', v_task_count
  );
end;
$$;

revoke all on function public.approve_plan_transaction(uuid) from public;
grant execute on function public.approve_plan_transaction(uuid) to authenticated;
