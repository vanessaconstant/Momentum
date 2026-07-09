import {
  combineDateAndTime,
  formatTimeRange,
  parseDateKey,
  toDateKey,
} from '@/lib/dateUtils';
import type { CalendarFilters, CalendarItem, CalendarItemType } from '@/types/calendar';
import { CALENDAR_TYPE_LABELS } from '@/types/calendar';

export function applyCalendarFilters(items: CalendarItem[], filters: CalendarFilters): CalendarItem[] {
  return items.filter((item) => {
    if (item.type === 'habit') return false;
    if (item.type === 'task') return filters.tasks;
    if (item.type === 'routine') return filters.routines;
    if (item.type === 'event') return filters.events;
    if (item.type === 'milestone') return filters.goalsProjects;
    return true;
  });
}

export function sortCalendarItems(items: CalendarItem[]): CalendarItem[] {
  return [...items].sort((a, b) => {
    if (a.allDay !== b.allDay) return a.allDay ? -1 : 1;
    const aTime = a.startAt ? new Date(a.startAt).getTime() : Number.MAX_SAFE_INTEGER;
    const bTime = b.startAt ? new Date(b.startAt).getTime() : Number.MAX_SAFE_INTEGER;
    if (aTime !== bTime) return aTime - bTime;
    return a.title.localeCompare(b.title);
  });
}

export function groupDayViewItems(items: CalendarItem[]) {
  const sorted = sortCalendarItems(items);
  const allDay = sorted.filter((item) => item.allDay);
  const timed = sorted.filter((item) => !item.allDay && item.startAt);
  const unscheduled = sorted.filter((item) => !item.allDay && !item.startAt);
  return { allDay, timed, unscheduled };
}

export function groupItemsByDateKey(items: CalendarItem[]): Record<string, CalendarItem[]> {
  return items.reduce<Record<string, CalendarItem[]>>((groups, item) => {
    groups[item.dateKey] = groups[item.dateKey] ? [...groups[item.dateKey], item] : [item];
    return groups;
  }, {});
}

export function buildCalendarSubtitle(
  type: CalendarItemType,
  options: {
    goalTitle?: string;
    projectTitle?: string;
    status?: string;
    routineProgress?: { completed: number; total: number };
  },
): string {
  const parts: string[] = [];

  if (type !== 'task') {
    parts.push(CALENDAR_TYPE_LABELS[type]);
  }

  if (options.routineProgress && options.routineProgress.total > 0) {
    parts.push(`${options.routineProgress.completed}/${options.routineProgress.total} complete`);
  } else if (options.status && type !== 'task') {
    parts.push(options.status);
  }
  const linked = [options.projectTitle, options.goalTitle].filter(Boolean).join(' · ');
  if (linked) parts.push(linked);
  return parts.join(' · ');
}

export function resolveItemStartAt(
  dateKey: string,
  startAt: string | null | undefined,
  scheduledTime: string | null | undefined,
  allDay = false,
): { startAt: string | null; allDay: boolean; timeLabel: string } {
  if (startAt) {
    return {
      startAt,
      allDay,
      timeLabel: formatTimeRange(startAt, null, allDay),
    };
  }
  if (scheduledTime) {
    const combined = combineDateAndTime(dateKey, scheduledTime).toISOString();
    return {
      startAt: combined,
      allDay: false,
      timeLabel: formatTimeRange(combined, null, false),
    };
  }
  return { startAt: null, allDay: true, timeLabel: 'All day' };
}

export function getCalendarMarkerColor(type: CalendarItemType): string {
  const colors: Record<CalendarItemType, string> = {
    task: '#5B8DEF',
    habit: '#4CAF82',
    routine: '#7C6CF0',
    event: '#E09B3D',
    milestone: '#D06C92',
  };
  return colors[type];
}

export function buildMonthGrid(month: Date): { date: Date | null; dateKey: string | null }[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = new Date(first);
  start.setDate(first.getDate() - first.getDay());

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    if (date.getMonth() !== month.getMonth()) {
      return { date: null, dateKey: null };
    }
    return { date, dateKey: toDateKey(date) };
  });
}

export function parseSelectedDate(dateKey: string): Date {
  return parseDateKey(dateKey);
}
