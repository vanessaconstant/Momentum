import { durationFromRange, extractTimeFromIso } from '@/lib/rescheduleDates';
import type { DidntGetDoneItem } from '@/types/today';
import type { CalendarItem } from '@/types/calendar';
import type { RescheduleTarget } from '@/types/reschedule';

export function rescheduleTargetFromCalendarItem(item: CalendarItem): RescheduleTarget {
  const scheduledTime = item.allDay ? null : extractTimeFromIso(item.startAt);

  return {
    itemType: item.type,
    sourceType: item.sourceType,
    sourceId: item.sourceId,
    dateKey: item.dateKey,
    title: item.title,
    scheduledTime,
    durationMinutes: durationFromRange(item.startAt, item.endAt),
    startAt: item.startAt,
    endAt: item.endAt,
    allDay: item.allDay,
    linkedGoalTitle: item.linkedGoalTitle,
    linkedProjectTitle: item.linkedProjectTitle,
    taskId: item.taskId,
    eventId: item.eventId,
    habitId: item.habitId,
    routineId: item.routineId,
    milestoneId: item.milestoneId,
    isMissed: false,
  };
}

export function rescheduleTargetFromMissedItem(item: DidntGetDoneItem): RescheduleTarget {
  return {
    itemType: 'task',
    sourceType: 'task',
    sourceId: item.id,
    dateKey: item.scheduledFor ?? getTodayFallback(),
    title: item.title,
    scheduledTime: item.scheduledTime ?? null,
    durationMinutes: null,
    startAt: null,
    endAt: null,
    allDay: !item.scheduledTime,
    linkedGoalTitle: item.goalTitle,
    linkedProjectTitle: item.projectTitle,
    taskId: item.id,
    eventId: item.calendarEventId ?? undefined,
    isMissed: true,
  };
}

export function rescheduleTargetFromTask(
  task: {
    id: string;
    title: string;
    scheduled_for: string | null;
    scheduled_time: string | null;
    estimated_minutes: number | null;
    goal_id?: string | null;
    project_id?: string | null;
  },
  options?: {
    eventId?: string;
    startAt?: string | null;
    endAt?: string | null;
    linkedGoalTitle?: string;
    linkedProjectTitle?: string;
    isMissed?: boolean;
  },
): RescheduleTarget {
  const dateKey = task.scheduled_for ?? getTodayFallback();
  return {
    itemType: 'task',
    sourceType: options?.eventId ? 'calendar_event' : 'task',
    sourceId: options?.eventId ?? task.id,
    dateKey,
    title: task.title,
    scheduledTime: task.scheduled_time,
    durationMinutes: task.estimated_minutes,
    startAt: options?.startAt ?? null,
    endAt: options?.endAt ?? null,
    allDay: !task.scheduled_time,
    linkedGoalTitle: options?.linkedGoalTitle,
    linkedProjectTitle: options?.linkedProjectTitle,
    taskId: task.id,
    eventId: options?.eventId,
    isMissed: options?.isMissed,
  };
}

export function rescheduleTargetFromEvent(event: {
  id: string;
  title: string;
  start_at: string;
  end_at: string | null;
  all_day: boolean;
  task_id?: string | null;
  habit_id?: string | null;
  routine_id?: string | null;
}): RescheduleTarget {
  const dateKey = event.start_at.slice(0, 10);
  const itemType = event.habit_id ? 'habit' : event.routine_id ? 'routine' : event.task_id ? 'task' : 'event';

  return {
    itemType,
    sourceType: 'calendar_event',
    sourceId: event.id,
    dateKey,
    title: event.title,
    scheduledTime: event.all_day ? null : extractTimeFromIso(event.start_at),
    durationMinutes: durationFromRange(event.start_at, event.end_at),
    startAt: event.start_at,
    endAt: event.end_at,
    allDay: event.all_day,
    taskId: event.task_id ?? undefined,
    eventId: event.id,
    habitId: event.habit_id ?? undefined,
    routineId: event.routine_id ?? undefined,
  };
}

export function rescheduleTargetFromMilestone(
  milestone: { id: string; title: string; due_date: string | null },
  linked?: { goalTitle?: string; projectTitle?: string },
): RescheduleTarget {
  return {
    itemType: 'milestone',
    sourceType: 'milestone',
    sourceId: milestone.id,
    dateKey: milestone.due_date ?? getTodayFallback(),
    title: milestone.title,
    scheduledTime: null,
    durationMinutes: null,
    startAt: null,
    endAt: null,
    allDay: true,
    milestoneId: milestone.id,
    linkedGoalTitle: linked?.goalTitle,
    linkedProjectTitle: linked?.projectTitle,
  };
}

function getTodayFallback(): string {
  return new Date().toISOString().slice(0, 10);
}
