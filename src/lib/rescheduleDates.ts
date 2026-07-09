import { addDays, parseDateKey, startOfLocalDay, toDateKey } from '@/lib/dateUtils';

export function getTodayKey(): string {
  return toDateKey(startOfLocalDay());
}

export function getTomorrowKey(): string {
  return toDateKey(addDays(startOfLocalDay(), 1));
}

export function getNextWeekSameWeekdayKey(fromDateKey: string): string {
  return toDateKey(addDays(parseDateKey(fromDateKey), 7));
}

export function extractTimeFromIso(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:00`;
}

export function buildEventStartAt(dateKey: string, scheduledTime: string | null, allDay: boolean): string {
  const date = parseDateKey(dateKey);
  if (allDay || !scheduledTime) {
    date.setHours(9, 0, 0, 0);
    return date.toISOString();
  }
  const [hours, minutes] = scheduledTime.split(':');
  date.setHours(Number(hours), Number(minutes), 0, 0);
  return date.toISOString();
}

export function computeEndAt(startAt: string, durationMinutes: number | null): string | null {
  if (!durationMinutes || durationMinutes <= 0) return null;
  const end = new Date(startAt);
  end.setMinutes(end.getMinutes() + durationMinutes);
  return end.toISOString();
}

export function durationFromRange(startAt: string | null, endAt: string | null): number | null {
  if (!startAt || !endAt) return null;
  const start = new Date(startAt);
  const end = new Date(endAt);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  const minutes = Math.round((end.getTime() - start.getTime()) / 60000);
  return minutes > 0 ? minutes : null;
}

export function formatDisplayDate(dateKey: string | null): string {
  if (!dateKey) return 'Not scheduled';
  const date = parseDateKey(dateKey);
  return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatDisplayTime(scheduledTime: string | null, allDay: boolean): string {
  if (allDay || !scheduledTime) return 'All day / no time';
  const [hours, minutes] = scheduledTime.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes ?? 0, 0, 0);
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}
