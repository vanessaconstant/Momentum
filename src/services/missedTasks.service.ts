import { buildTaskScheduleContext, formatMissedScheduleLabel, isTaskMissed } from '@/lib/taskMissed';
import { startOfLocalDay } from '@/lib/dateUtils';
import { getCurrentUserId, throwOnErrorList } from '@/lib/serviceUtils';
import { supabase } from '@/lib/supabase';
import { rescheduleMissedTaskSchema, type RescheduleMissedTaskInput } from '@/schemas/missedTasks';
import {
  createCalendarEvent,
  softDeleteCalendarEvent,
  updateCalendarEvent,
} from '@/services/calendarEvents.service';
import { getTaskById, listTasks, softDeleteTask, updateTask } from '@/services/tasks.service';
import type { MissedResolution } from '@/lib/taskMissed';
import type { DidntGetDoneItem } from '@/types/today';
import type { CalendarEvent, Goal, Project, Task } from '@/types/entities';

function nowIso(): string {
  return new Date().toISOString();
}

async function listTaskLinkedEvents(): Promise<CalendarEvent[]> {
  const userId = await getCurrentUserId();
  return throwOnErrorList(
    await supabase
      .from('calendar_events')
      .select('*')
      .eq('user_id', userId)
      .eq('event_type', 'task')
      .not('task_id', 'is', null)
      .is('deleted_at', null)
      .order('start_at', { ascending: false }),
  );
}

async function resolveMissedTask(
  taskId: string,
  resolution: MissedResolution,
  patch: Parameters<typeof updateTask>[1],
): Promise<Task> {
  return updateTask(taskId, {
    ...patch,
    missed_status: 'resolved',
    missed_resolution: resolution,
    missed_resolved_at: nowIso(),
  });
}

function buildEventStartAt(scheduledFor: string, scheduledTime?: string | null): string {
  if (scheduledTime) {
    const [hours, minutes] = scheduledTime.split(':');
    const date = new Date(`${scheduledFor}T12:00:00`);
    date.setHours(Number(hours), Number(minutes), 0, 0);
    return date.toISOString();
  }
  const date = startOfLocalDay(new Date(`${scheduledFor}T12:00:00`));
  date.setHours(9, 0, 0, 0);
  return date.toISOString();
}

export async function syncMissedTaskStates(
  tasks: Task[],
  events: CalendarEvent[],
  now: Date = new Date(),
): Promise<Task[]> {
  const updates: Promise<Task>[] = [];

  for (const task of tasks) {
    if (task.missed_status === 'resolved') continue;

    const context = buildTaskScheduleContext(task.id, events);
    const shouldBeMissed = isTaskMissed(task, context, now);

    if (shouldBeMissed && task.missed_status !== 'unresolved') {
      updates.push(
        updateTask(task.id, {
          missed_status: 'unresolved',
          missed_at: task.missed_at ?? nowIso(),
        }),
      );
    }
  }

  if (updates.length === 0) return tasks;

  await Promise.all(updates);

  return listTasks();
}

export async function getUnresolvedMissedTasks(
  projects: Project[],
  goals: Goal[],
): Promise<DidntGetDoneItem[]> {
  const [tasks, events] = await Promise.all([listTasks(), listTaskLinkedEvents()]);
  const syncedTasks = await syncMissedTaskStates(tasks, events);
  const projectMap = new Map(projects.map((project) => [project.id, project]));
  const goalMap = new Map(goals.map((goal) => [goal.id, goal]));

  return syncedTasks
    .filter((task) => task.missed_status === 'unresolved')
    .map((task) => {
      const context = buildTaskScheduleContext(task.id, events);
      const project = task.project_id ? projectMap.get(task.project_id) : undefined;
      const goal = task.goal_id
        ? goalMap.get(task.goal_id)
        : project
          ? goalMap.get(project.goal_id)
          : undefined;

      return {
        id: task.id,
        title: task.title,
        scheduleLabel: formatMissedScheduleLabel(task, context),
        projectTitle: project?.title,
        goalTitle: goal?.title,
        scheduledFor: task.scheduled_for,
        scheduledTime: task.scheduled_time,
        calendarEventId: context.calendarEvent?.id,
        category: task.category,
        iconKey: task.icon_key,
        iconColor: task.icon_color,
      };
    });
}

export async function getUnresolvedMissedTaskCount(): Promise<number> {
  const [tasks, events] = await Promise.all([listTasks(), listTaskLinkedEvents()]);
  const syncedTasks = await syncMissedTaskStates(tasks, events);
  return syncedTasks.filter((task) => task.missed_status === 'unresolved').length;
}

export async function completeMissedTask(taskId: string): Promise<Task> {
  await getTaskById(taskId);
  return resolveMissedTask(taskId, 'completed', {
    status: 'completed',
    completed_at: nowIso(),
  });
}

export async function rescheduleMissedTask(
  taskId: string,
  input: RescheduleMissedTaskInput,
): Promise<Task> {
  const payload = rescheduleMissedTaskSchema.parse(input);
  const task = await getTaskById(taskId);
  const events = await listTaskLinkedEvents();
  const context = buildTaskScheduleContext(taskId, events);
  const previousDate = task.scheduled_for;

  const updatedTask = await resolveMissedTask(taskId, 'rescheduled', {
    status: 'scheduled',
    scheduled_for: payload.scheduled_for,
    scheduled_time: payload.scheduled_time ?? null,
    moved_from_date: previousDate ?? task.moved_from_date ?? null,
  });

  const startAt = buildEventStartAt(payload.scheduled_for, payload.scheduled_time);
  if (context.calendarEvent) {
    await updateCalendarEvent(context.calendarEvent.id, {
      start_at: startAt,
      end_at: null,
      all_day: !payload.scheduled_time,
      rescheduled_at: nowIso(),
      moved_from_start_at: context.calendarEvent.start_at,
      moved_from_end_at: context.calendarEvent.end_at,
    });
  } else {
    await createCalendarEvent({
      title: task.title,
      event_type: 'task',
      start_at: startAt,
      end_at: null,
      all_day: !payload.scheduled_time,
      task_id: taskId,
    });
  }

  return updatedTask;
}

export async function moveMissedTaskToLater(taskId: string): Promise<Task> {
  await getTaskById(taskId);
  return resolveMissedTask(taskId, 'moved_to_later', {
    status: 'later',
    scheduled_for: null,
    scheduled_time: null,
  });
}

export async function moveMissedTaskToBacklog(taskId: string): Promise<Task> {
  await getTaskById(taskId);
  return resolveMissedTask(taskId, 'moved_to_backlog', {
    status: 'backlog',
    scheduled_for: null,
    scheduled_time: null,
  });
}

export async function deleteMissedTask(taskId: string): Promise<void> {
  const task = await getTaskById(taskId);
  const events = await listTaskLinkedEvents();
  const context = buildTaskScheduleContext(taskId, events);

  await resolveMissedTask(taskId, 'deleted', {
    status: 'removed',
  });

  if (context.calendarEvent) {
    await softDeleteCalendarEvent(context.calendarEvent.id);
  }

  await softDeleteTask(task.id);
}
