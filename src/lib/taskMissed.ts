import { addDays, endOfLocalDay, isSameLocalDay, startOfLocalDay, toDateKey } from '@/lib/dateUtils';
import type { CalendarEvent, Task } from '@/types/entities';

export type MissedStatus = 'unresolved' | 'resolved';
export type MissedResolution =
  | 'completed'
  | 'rescheduled'
  | 'moved_to_later'
  | 'moved_to_backlog'
  | 'deleted'
  | 'dismissed';

export interface TaskScheduleContext {
  calendarEvent?: CalendarEvent | null;
}

function parseDateKey(key: string): Date {
  return new Date(`${key}T12:00:00`);
}

function combineDateAndTime(dateKey: string, timeValue: string): Date {
  const [hours, minutes] = timeValue.split(':').map(Number);
  const date = parseDateKey(dateKey);
  date.setHours(hours, minutes ?? 0, 0, 0);
  return date;
}

function getPrimaryTaskEvent(events: CalendarEvent[]): CalendarEvent | undefined {
  return events
    .filter((event) => event.event_type === 'task' && !event.deleted_at)
    .sort((a, b) => new Date(b.start_at).getTime() - new Date(a.start_at).getTime())[0];
}

export function isTaskComplete(task: Task): boolean {
  return task.status === 'completed' || Boolean(task.completed_at);
}

export function isTaskMissed(
  task: Task,
  context: TaskScheduleContext = {},
  now: Date = new Date(),
): boolean {
  if (isTaskComplete(task)) return false;
  if (task.status === 'removed' || task.status === 'later' || task.status === 'backlog') return false;

  const todayStart = startOfLocalDay(now);
  const todayKey = toDateKey(todayStart);
  const endOfToday = endOfLocalDay(now);
  const event = context.calendarEvent ?? undefined;

  const scheduledDate = task.scheduled_for;
  const scheduledTime = task.scheduled_time;
  const eventStart = event?.start_at ? new Date(event.start_at) : null;

  const hasSchedule = Boolean(scheduledDate || eventStart);
  if (!hasSchedule) return false;

  if (scheduledDate && scheduledDate < todayKey) return true;

  if (scheduledDate === todayKey) {
    if (scheduledTime) {
      return combineDateAndTime(scheduledDate, scheduledTime) < now;
    }
    if (eventStart && isSameLocalDay(eventStart, now) && !event?.all_day) {
      return eventStart < now;
    }
    return now > endOfToday;
  }

  if (eventStart) {
    const eventDay = startOfLocalDay(eventStart);
    const eventKey = toDateKey(eventDay);
    if (eventKey < todayKey) return true;
    if (eventKey === todayKey) {
      if (event?.all_day) return now > endOfToday;
      return eventStart < now;
    }
  }

  return false;
}

export function formatMissedScheduleLabel(
  task: Task,
  context: TaskScheduleContext = {},
  now: Date = new Date(),
): string {
  const todayKey = toDateKey(startOfLocalDay(now));
  const yesterdayKey = toDateKey(addDays(startOfLocalDay(now), -1));
  const event = context.calendarEvent;
  const scheduledDate = task.scheduled_for;
  const eventStart = event?.start_at ? new Date(event.start_at) : null;

  if (scheduledDate === yesterdayKey) return 'Scheduled for yesterday';
  if (scheduledDate === todayKey || (eventStart && isSameLocalDay(eventStart, now))) {
    return 'Scheduled earlier today';
  }

  const labelDate = scheduledDate
    ? parseDateKey(scheduledDate)
    : eventStart ?? null;

  if (labelDate) {
    const day = labelDate.toLocaleDateString(undefined, { weekday: 'long' });
    return `Originally planned for ${day}`;
  }

  return 'Still pending';
}

export function buildTaskScheduleContext(
  taskId: string,
  events: CalendarEvent[],
): TaskScheduleContext {
  const taskEvents = events.filter((event) => event.task_id === taskId);
  return { calendarEvent: getPrimaryTaskEvent(taskEvents) };
}

export function formatDidntGetDoneSubtitle(count: number): string {
  return count === 1 ? '1 item needs a next step' : `${count} items need a next step`;
}
