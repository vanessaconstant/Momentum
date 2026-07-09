import { formatTimeRange } from '@/lib/dateUtils';
import type { CalendarItem } from '@/types/calendar';

export const CALENDAR_HOUR_HEIGHT = 48;
export const DAY_VIEW_START_HOUR = 0;
export const DAY_VIEW_END_HOUR = 23;
export const CALENDAR_TIMELINE_START_HOUR = 6;
export const CALENDAR_TIMELINE_END_HOUR = 23;
export const WEEK_FOCUS_START_HOUR = 6;
export const WEEK_FOCUS_END_HOUR = 18;
export const WEEK_FOCUS_HOUR_COUNT = WEEK_FOCUS_END_HOUR - WEEK_FOCUS_START_HOUR;
export const WEEK_VIEWPORT_HOUR_COUNT = 7;
export const WEEK_TIMELINE_START_HOUR = 0;
export const WEEK_TIMELINE_END_HOUR = 24;
export const DEFAULT_BLOCK_DURATION_MINUTES = 30;

export interface CalendarBlockAccent {
  accent: string;
  background: string;
}

export interface PositionedCalendarBlock {
  item: CalendarItem;
  top: number;
  height: number;
  startMinutes: number;
  endMinutes: number;
}

export function isItemCompleted(item: CalendarItem): boolean {
  return item.status?.toLowerCase() === 'completed';
}

export function getCalendarBlockAccent(item: CalendarItem): CalendarBlockAccent {
  if (item.type === 'routine') {
    return { accent: '#A78BFA', background: '#1E1B4B' };
  }
  if (item.type === 'habit') {
    return { accent: '#4ADE80', background: '#14291F' };
  }
  if (item.category === 'eating' || item.category === 'cooking') {
    return { accent: '#FBBF24', background: '#2A2214' };
  }
  if (item.category === 'workout' || item.category === 'health') {
    return { accent: '#4ADE80', background: '#14291F' };
  }
  if (item.category === 'meeting' || item.subtitle?.toLowerCase().includes('meeting')) {
    return { accent: '#60A5FA', background: '#142033' };
  }
  if (item.category === 'focus' || item.title.toLowerCase().includes('focus')) {
    return { accent: '#60A5FA', background: '#142033' };
  }
  if (item.category === 'sleep' || item.title.toLowerCase().includes('sleep')) {
    return { accent: '#6366F1', background: '#1E1B4B' };
  }
  if (item.type === 'event') {
    return { accent: '#60A5FA', background: '#142033' };
  }
  if (item.type === 'milestone') {
    return { accent: '#F472B6', background: '#2A1418' };
  }
  if (item.iconColor) {
    return { accent: item.iconColor, background: '#1A1F2E' };
  }
  return { accent: '#2DD4BF', background: '#14291F' };
}

export function getItemStartMinutes(item: CalendarItem): number | null {
  if (!item.startAt) return null;
  const date = new Date(item.startAt);
  return date.getHours() * 60 + date.getMinutes();
}

export function getItemDurationMinutes(item: CalendarItem): number {
  if (item.startAt && item.endAt) {
    const start = new Date(item.startAt).getTime();
    const end = new Date(item.endAt).getTime();
    const minutes = Math.round((end - start) / 60000);
    if (minutes > 0) return minutes;
  }
  if (item.durationMinutes && item.durationMinutes > 0) return item.durationMinutes;
  if (item.type === 'routine') return 60;
  if (item.type === 'habit') return 30;
  if (item.title.toLowerCase().includes('focus')) return 90;
  if (item.title.toLowerCase().includes('meeting')) return 60;
  if (item.category === 'eating') return 45;
  return DEFAULT_BLOCK_DURATION_MINUTES;
}

export function getItemTimeRangeLabel(item: CalendarItem): string {
  if (item.allDay || !item.startAt) return 'Anytime today';
  const duration = getItemDurationMinutes(item);
  const end = new Date(new Date(item.startAt).getTime() + duration * 60000);
  return formatTimeRange(item.startAt, end.toISOString(), false);
}

export function getTimelineAnchorMinutes(timelineStartMinutes: number): number {
  return Math.floor(timelineStartMinutes / 60) * 60;
}

export function minutesToTop(minutes: number, timelineAnchorMinutes: number, hourHeight = CALENDAR_HOUR_HEIGHT): number {
  return ((minutes - timelineAnchorMinutes) / 60) * hourHeight;
}

export function durationToHeight(minutes: number, hourHeight = CALENDAR_HOUR_HEIGHT): number {
  return (minutes / 60) * hourHeight;
}

export function isShortCalendarBlock(item: CalendarItem, blockHeight?: number): boolean {
  const duration = getItemDurationMinutes(item);
  if (duration <= 30) return true;
  if (blockHeight !== undefined) return blockHeight <= durationToHeight(30);
  return false;
}

export function isMicroCalendarBlock(item: CalendarItem, blockHeight?: number): boolean {
  const duration = getItemDurationMinutes(item);
  if (duration <= 15) return true;
  if (blockHeight !== undefined) return blockHeight <= durationToHeight(15);
  return false;
}

export function layoutTimedBlocks(
  items: CalendarItem[],
  timelineAnchorMinutes: number,
  visibleStartMinutes: number,
  visibleEndMinutes: number,
  hourHeight = CALENDAR_HOUR_HEIGHT,
): PositionedCalendarBlock[] {
  const timed = items.filter((item) => !item.allDay && item.startAt);

  return timed
    .map((item) => {
      const startMinutes = getItemStartMinutes(item) ?? visibleStartMinutes;
      const duration = getItemDurationMinutes(item);
      const endMinutes = startMinutes + duration;
      const clampedStart = Math.max(startMinutes, visibleStartMinutes);
      const clampedEnd = Math.min(endMinutes, visibleEndMinutes);
      if (clampedEnd <= clampedStart) return null;

      return {
        item,
        startMinutes: clampedStart,
        endMinutes: clampedEnd,
        top: minutesToTop(clampedStart, timelineAnchorMinutes, hourHeight),
        height: durationToHeight(clampedEnd - clampedStart, hourHeight),
      };
    })
    .filter((block): block is PositionedCalendarBlock => block !== null)
    .sort((a, b) => a.startMinutes - b.startMinutes);
}

export function buildHourLabels(startHour: number, endHour: number): number[] {
  return Array.from({ length: endHour - startHour + 1 }, (_, index) => startHour + index);
}

export function formatHourLabel(hour24: number): string {
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12} ${period}`;
}

export function getCurrentTimeMinutes(now = new Date()): number {
  return now.getHours() * 60 + now.getMinutes();
}

export function countItemsByDateKey(items: CalendarItem[]): Record<string, number> {
  return items.reduce<Record<string, number>>((counts, item) => {
    counts[item.dateKey] = (counts[item.dateKey] ?? 0) + 1;
    return counts;
  }, {});
}

export function getMarkerColorsForDay(items: CalendarItem[]): string[] {
  const colors = items.slice(0, 4).map((item) => getCalendarBlockAccent(item).accent);
  return [...new Set(colors)];
}
