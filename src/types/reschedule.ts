import type { CalendarItemType, CalendarSourceType } from '@/types/calendar';

import type { MissedResolution } from '@/lib/taskMissed';
import type { Task } from '@/types/entities';

export type RescheduleActionType =
  | 'rescheduled'
  | 'moved_to_today'
  | 'moved_to_tomorrow'
  | 'moved_to_next_week'
  | 'duration_changed'
  | 'removed_from_calendar'
  | 'drag_rescheduled';

export interface RescheduleTarget {
  itemType: CalendarItemType;
  sourceType: CalendarSourceType;
  sourceId: string;
  dateKey: string;
  title: string;
  scheduledTime: string | null;
  durationMinutes: number | null;
  startAt: string | null;
  endAt: string | null;
  allDay: boolean;
  linkedGoalTitle?: string;
  linkedProjectTitle?: string;
  taskId?: string;
  eventId?: string;
  habitId?: string;
  routineId?: string;
  milestoneId?: string;
  isMissed?: boolean;
}

export interface ScheduleSnapshot {
  dateKey: string | null;
  scheduledTime: string | null;
  durationMinutes: number | null;
  startAt: string | null;
  endAt: string | null;
  allDay: boolean;
  taskStatus?: Task['status'] | null;
  missedStatus?: 'unresolved' | 'resolved' | null;
  missedResolution?: MissedResolution | null;
  missedResolvedAt?: string | null;
}

export interface RescheduleResult {
  target: RescheduleTarget;
  actionType: RescheduleActionType;
  message: string;
  snapshot: ScheduleSnapshot;
}

export interface RescheduleDateTimeInput {
  dateKey: string;
  scheduledTime: string | null;
  allDay: boolean;
}
