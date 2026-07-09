-- =============================================================================
-- Momentum: Didn't Get Done — unresolved missed task tracking
-- Factual, neutral language. Tasks persist until the user chooses a next step.
-- =============================================================================

alter type public.task_status add value if not exists 'later';
alter type public.task_status add value if not exists 'backlog';

alter table public.tasks
  add column if not exists scheduled_time time,
  add column if not exists missed_at timestamptz,
  add column if not exists missed_status text,
  add column if not exists missed_resolved_at timestamptz,
  add column if not exists missed_resolution text;

alter table public.tasks
  drop constraint if exists tasks_missed_status_check;

alter table public.tasks
  add constraint tasks_missed_status_check
  check (missed_status is null or missed_status in ('unresolved', 'resolved'));

alter table public.tasks
  drop constraint if exists tasks_missed_resolution_check;

alter table public.tasks
  add constraint tasks_missed_resolution_check
  check (
    missed_resolution is null
    or missed_resolution in (
      'completed',
      'rescheduled',
      'moved_to_later',
      'moved_to_backlog',
      'deleted',
      'dismissed'
    )
  );

comment on column public.tasks.scheduled_time is 'Optional local time for scheduled_for';
comment on column public.tasks.missed_at is 'When the task was first marked as missed';
comment on column public.tasks.missed_status is 'null | unresolved | resolved';
comment on column public.tasks.missed_resolution is 'How the user resolved missed work';

create index if not exists tasks_missed_status_idx
  on public.tasks (user_id, missed_status)
  where deleted_at is null and missed_status = 'unresolved';
