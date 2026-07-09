import { buildRescheduleLogMessage, type RescheduleLogMetadata } from '@/lib/rescheduleLog';
import {
  buildEventStartAt,
  computeEndAt,
  getNextWeekSameWeekdayKey,
  getTodayKey,
  getTomorrowKey,
} from '@/lib/rescheduleDates';
import { parseFrequencyConfig } from '@/lib/habitStreaks';
import type { MissedResolution } from '@/lib/taskMissed';
import { getCurrentUserId, throwOnErrorList } from '@/lib/serviceUtils';
import { supabase } from '@/lib/supabase';
import { createActivityLog } from '@/services/activityLog.service';
import {
  createCalendarEvent,
  getCalendarEventById,
  softDeleteCalendarEvent,
  updateCalendarEvent,
} from '@/services/calendarEvents.service';
import { getHabitById, updateHabit } from '@/services/habits.service';
import { updateMilestone } from '@/services/milestones.service';
import { getTaskById, updateTask } from '@/services/tasks.service';
import type { UpdateTaskInput } from '@/schemas';
import type {
  RescheduleActionType,
  RescheduleDateTimeInput,
  RescheduleResult,
  RescheduleTarget,
  ScheduleSnapshot,
} from '@/types/reschedule';
import type { Task } from '@/types/entities';

function nowIso(): string {
  return new Date().toISOString();
}

function snapshotFromTarget(target: RescheduleTarget): ScheduleSnapshot {
  return {
    dateKey: target.dateKey,
    scheduledTime: target.scheduledTime,
    durationMinutes: target.durationMinutes,
    startAt: target.startAt,
    endAt: target.endAt,
    allDay: target.allDay,
  };
}

async function logReschedule(
  target: RescheduleTarget,
  actionType: RescheduleActionType,
  previous: ScheduleSnapshot,
  next: ScheduleSnapshot,
): Promise<void> {
  const metadata: RescheduleLogMetadata = {
    action_type: actionType,
    item_type: target.itemType,
    item_id: target.sourceId,
    previous_date: previous.dateKey,
    previous_time: previous.scheduledTime,
    previous_duration: previous.durationMinutes,
    new_date: next.dateKey,
    new_time: next.scheduledTime,
    new_duration: next.durationMinutes,
  };

  await createActivityLog({
    activity_type: actionType === 'removed_from_calendar' ? 'moved' : 'rescheduled',
    resource_type: target.itemType === 'milestone' ? 'milestones' : target.eventId ? 'calendar_events' : 'tasks',
    resource_id: target.eventId ?? target.taskId ?? target.milestoneId ?? target.sourceId,
    description: buildRescheduleLogMessage(
      target.title,
      actionType,
      previous.dateKey,
      next.dateKey,
      previous.durationMinutes,
      next.durationMinutes,
    ),
    metadata: metadata as unknown as Record<string, unknown>,
  });
}

async function resolveMissedTaskIfNeeded(taskId: string, task: Task): Promise<Task> {
  if (task.missed_status !== 'unresolved') return task;
  return updateTask(taskId, {
    missed_status: 'resolved',
    missed_resolution: 'rescheduled',
    missed_resolved_at: nowIso(),
  });
}

async function syncTaskSchedule(
  taskId: string,
  dateKey: string,
  scheduledTime: string | null,
  allDay: boolean,
  durationMinutes: number | null,
  eventId?: string,
): Promise<void> {
  const task = await getTaskById(taskId);
  const startAt = buildEventStartAt(dateKey, scheduledTime, allDay);
  const endAt = computeEndAt(startAt, durationMinutes ?? task.estimated_minutes);

  await updateTask(taskId, {
    status: 'scheduled',
    scheduled_for: dateKey,
    scheduled_time: scheduledTime,
    moved_from_date: task.scheduled_for ?? task.moved_from_date ?? null,
    estimated_minutes: durationMinutes ?? task.estimated_minutes,
  });

  if (eventId) {
    const event = await getCalendarEventById(eventId);
    await updateCalendarEvent(eventId, {
      start_at: startAt,
      end_at: endAt,
      all_day: allDay || !scheduledTime,
      rescheduled_at: nowIso(),
      moved_from_start_at: event.start_at,
      moved_from_end_at: event.end_at,
    });
    return;
  }

  const userId = await getCurrentUserId();
  const existing = throwOnErrorList(
    await supabase
      .from('calendar_events')
      .select('*')
      .eq('user_id', userId)
      .eq('task_id', taskId)
      .is('deleted_at', null)
      .limit(1),
  )[0];

  if (existing) {
    await updateCalendarEvent(existing.id, {
      start_at: startAt,
      end_at: endAt,
      all_day: allDay || !scheduledTime,
      rescheduled_at: nowIso(),
      moved_from_start_at: existing.start_at,
      moved_from_end_at: existing.end_at,
    });
    return;
  }

  await createCalendarEvent({
    title: task.title,
    event_type: 'task',
    start_at: startAt,
    end_at: endAt,
    all_day: allDay || !scheduledTime,
    task_id: taskId,
  });
}

async function syncCalendarEventSchedule(
  eventId: string,
  dateKey: string,
  scheduledTime: string | null,
  allDay: boolean,
  durationMinutes: number | null,
): Promise<void> {
  const event = await getCalendarEventById(eventId);
  const startAt = buildEventStartAt(dateKey, scheduledTime, allDay);
  const endAt = computeEndAt(startAt, durationMinutes);

  await updateCalendarEvent(eventId, {
    start_at: startAt,
    end_at: endAt,
    all_day: allDay || !scheduledTime,
    rescheduled_at: nowIso(),
    moved_from_start_at: event.start_at,
    moved_from_end_at: event.end_at,
  });

  if (event.task_id) {
    await updateTask(event.task_id, {
      scheduled_for: dateKey,
      scheduled_time: scheduledTime,
      status: 'scheduled',
    });
  }
}

async function skipHabitOnDate(habitId: string, dateKey: string): Promise<void> {
  const habit = await getHabitById(habitId);
  const config = parseFrequencyConfig(habit.frequency_config) ?? {};
  const skippedDates = new Set(config.skipped_dates ?? []);
  skippedDates.add(dateKey);
  await updateHabit(habitId, {
    frequency_config: { ...config, skipped_dates: Array.from(skippedDates) },
  });
}

async function applySchedule(
  target: RescheduleTarget,
  dateKey: string,
  scheduledTime: string | null,
  allDay: boolean,
  durationMinutes: number | null,
  actionType: RescheduleActionType,
): Promise<RescheduleResult> {
  const previous = snapshotFromTarget(target);
  const next: ScheduleSnapshot = {
    dateKey,
    scheduledTime,
    durationMinutes: durationMinutes ?? target.durationMinutes,
    startAt: buildEventStartAt(dateKey, scheduledTime, allDay),
    endAt: computeEndAt(buildEventStartAt(dateKey, scheduledTime, allDay), durationMinutes ?? target.durationMinutes),
    allDay,
  };

  if (target.itemType === 'task' || target.taskId) {
    const taskId = target.taskId ?? target.sourceId;
    await syncTaskSchedule(taskId, dateKey, scheduledTime, allDay, next.durationMinutes, target.eventId);
    const task = await getTaskById(taskId);
    if (target.isMissed || task.missed_status === 'unresolved') {
      await resolveMissedTaskIfNeeded(taskId, task);
    }
  } else if (target.itemType === 'milestone' && target.milestoneId) {
    await updateMilestone(target.milestoneId, { due_date: dateKey });
  } else if (target.eventId) {
    await syncCalendarEventSchedule(target.eventId, dateKey, scheduledTime, allDay, next.durationMinutes);
  } else if (target.habitId) {
    const habit = await getHabitById(target.habitId);
    await createCalendarEvent({
      title: habit.title,
      event_type: 'habit',
      start_at: next.startAt!,
      end_at: next.endAt,
      all_day: allDay || !scheduledTime,
      habit_id: target.habitId,
    });
  } else if (target.routineId) {
    const startAt = next.startAt!;
    await createCalendarEvent({
      title: target.title,
      event_type: 'routine',
      start_at: startAt,
      end_at: next.endAt,
      all_day: allDay || !scheduledTime,
      routine_id: target.routineId,
    });
  }

  const message =
    actionType === 'moved_to_today'
      ? 'Moved to today.'
      : actionType === 'moved_to_tomorrow'
        ? 'Moved to tomorrow.'
        : actionType === 'moved_to_next_week'
          ? 'Moved to next week.'
          : buildRescheduleLogMessage(target.title, actionType, previous.dateKey, dateKey, previous.durationMinutes, next.durationMinutes);

  await logReschedule(target, actionType, previous, next);

  return { target, actionType, message, snapshot: previous };
}

export async function moveToToday(target: RescheduleTarget): Promise<RescheduleResult> {
  return applySchedule(
    target,
    getTodayKey(),
    target.scheduledTime,
    target.allDay && !target.scheduledTime,
    target.durationMinutes,
    'moved_to_today',
  );
}

export async function moveToTomorrow(target: RescheduleTarget): Promise<RescheduleResult> {
  return applySchedule(
    target,
    getTomorrowKey(),
    target.scheduledTime,
    target.allDay && !target.scheduledTime,
    target.durationMinutes,
    'moved_to_tomorrow',
  );
}

export async function moveToNextWeek(target: RescheduleTarget): Promise<RescheduleResult> {
  return applySchedule(
    target,
    getNextWeekSameWeekdayKey(target.dateKey),
    target.scheduledTime,
    target.allDay && !target.scheduledTime,
    target.durationMinutes,
    'moved_to_next_week',
  );
}

export async function pickDateTime(
  target: RescheduleTarget,
  input: RescheduleDateTimeInput,
): Promise<RescheduleResult> {
  return applySchedule(
    target,
    input.dateKey,
    input.scheduledTime,
    input.allDay,
    target.durationMinutes,
    'rescheduled',
  );
}

export async function changeDuration(
  target: RescheduleTarget,
  durationMinutes: number,
): Promise<RescheduleResult> {
  const previous = snapshotFromTarget(target);
  const dateKey = target.dateKey;
  const scheduledTime = target.scheduledTime;
  const allDay = target.allDay && !scheduledTime;

  if (target.itemType === 'task' || target.taskId) {
    const taskId = target.taskId ?? target.sourceId;
    await syncTaskSchedule(taskId, dateKey, scheduledTime, allDay, durationMinutes, target.eventId);
  } else if (target.eventId) {
    await syncCalendarEventSchedule(target.eventId, dateKey, scheduledTime, allDay, durationMinutes);
  }

  const next: ScheduleSnapshot = {
    ...previous,
    durationMinutes,
    endAt: computeEndAt(buildEventStartAt(dateKey, scheduledTime, allDay), durationMinutes),
  };

  await logReschedule(target, 'duration_changed', previous, next);

  return {
    target,
    actionType: 'duration_changed',
    message: buildRescheduleLogMessage(target.title, 'duration_changed', previous.dateKey, dateKey, previous.durationMinutes, durationMinutes),
    snapshot: previous,
  };
}

export async function removeFromCalendar(target: RescheduleTarget): Promise<RescheduleResult> {
  const previous = snapshotFromTarget(target);

  if (target.itemType === 'task' || target.taskId) {
    const taskId = target.taskId ?? target.sourceId;
    const task = await getTaskById(taskId);
    previous.taskStatus = task.status;
    previous.missedStatus = task.missed_status as 'unresolved' | 'resolved' | null;
    previous.missedResolution = task.missed_resolution as MissedResolution | null;
    previous.missedResolvedAt = task.missed_resolved_at;

    const nextStatus = task.status === 'backlog' ? 'backlog' : 'later';
    await updateTask(taskId, {
      scheduled_for: null,
      scheduled_time: null,
      status: nextStatus,
      moved_from_date: task.scheduled_for ?? task.moved_from_date ?? null,
    });
    if (target.isMissed || task.missed_status === 'unresolved') {
      await resolveMissedTaskIfNeeded(taskId, task);
    }
    if (target.eventId) {
      await softDeleteCalendarEvent(target.eventId);
    }
  } else if (target.itemType === 'milestone' && target.milestoneId) {
    await updateMilestone(target.milestoneId, { due_date: null });
  } else if (target.eventId) {
    const event = await getCalendarEventById(target.eventId);
    if (event.task_id) {
      await updateTask(event.task_id, { scheduled_for: null, scheduled_time: null, status: 'later' });
    }
    await softDeleteCalendarEvent(target.eventId);
  } else if (target.habitId) {
    await skipHabitOnDate(target.habitId, target.dateKey);
  }

  const next: ScheduleSnapshot = {
    dateKey: null,
    scheduledTime: null,
    durationMinutes: null,
    startAt: null,
    endAt: null,
    allDay: true,
  };

  await logReschedule(target, 'removed_from_calendar', previous, next);

  return {
    target,
    actionType: 'removed_from_calendar',
    message: 'Removed from calendar.',
    snapshot: previous,
  };
}

export async function undoReschedule(
  target: RescheduleTarget,
  snapshot: ScheduleSnapshot,
): Promise<void> {
  if (!snapshot.dateKey) {
    if (target.taskId) {
      const patch: UpdateTaskInput = {
        scheduled_for: null,
        scheduled_time: null,
        status: (snapshot.taskStatus as Task['status']) ?? 'later',
        missed_status: snapshot.missedStatus ?? null,
        missed_resolution: snapshot.missedResolution ?? null,
        missed_resolved_at: snapshot.missedResolvedAt ?? null,
      };
      await updateTask(target.taskId, patch);
    }
    if (target.milestoneId) {
      await updateMilestone(target.milestoneId, { due_date: null });
    }
    return;
  }

  await applySchedule(
    target,
    snapshot.dateKey,
    snapshot.scheduledTime,
    snapshot.allDay,
    snapshot.durationMinutes,
    'rescheduled',
  );
}
