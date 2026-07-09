import { addDays, parseDateKey, startOfLocalDay, startOfWeek, toDateKey } from '@/lib/dateUtils';
import type { CreateTaskPriority, ReminderOption } from '@/types/createTask';

export const TASK_TITLE_MAX_LENGTH = 150;

export const DURATION_PRESET_MINUTES = [15, 30, 60, 120] as const;

export const DURATION_OPTIONS = [
  { label: '15 min', minutes: 15 },
  { label: '30 min', minutes: 30 },
  { label: '1 hour', minutes: 60 },
  { label: '2 hours', minutes: 120 },
] as const;

export function isPresetDuration(minutes: number | null): boolean {
  if (!minutes) return false;
  return (DURATION_PRESET_MINUTES as readonly number[]).includes(minutes);
}

export function parseCustomDurationMinutes(hoursInput: string, minutesInput: string): number | null {
  const hours = hoursInput.trim() === '' ? 0 : Number(hoursInput);
  const minutes = minutesInput.trim() === '' ? 0 : Number(minutesInput);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
  if (hours < 0 || minutes < 0 || minutes > 59) return null;
  const total = hours * 60 + minutes;
  if (total <= 0) return null;
  if (total > 24 * 60) return null;
  return total;
}

export const LOCATION_OPTIONS = ['Home', 'Office', 'Gym', 'Target', 'Dentist', 'Custom'] as const;

export const TAG_OPTIONS = ['Work', 'Personal', 'Errands', 'Health', 'Finance', 'Family'] as const;

export const PRIORITY_OPTIONS: { value: CreateTaskPriority; label: string; color: string }[] = [
  { value: 'low', label: 'Low', color: '#94A3B8' },
  { value: 'medium', label: 'Medium', color: '#FB923C' },
  { value: 'high', label: 'High', color: '#F87171' },
  { value: 'urgent', label: 'Urgent', color: '#EF4444' },
];

export const REMINDER_OPTIONS: { value: ReminderOption; label: string }[] = [
  { value: 'at_due_time', label: 'At due time' },
  { value: '10_min_before', label: '10 min before' },
  { value: '30_min_before', label: '30 min before' },
  { value: '1_hour_before', label: '1 hour before' },
  { value: '1_day_before', label: '1 day before' },
  { value: 'custom', label: 'Custom' },
];

export const TIME_OPTIONS = [
  { label: '8:00 AM', value: '08:00' },
  { label: '9:00 AM', value: '09:00' },
  { label: '10:00 AM', value: '10:00' },
  { label: '12:00 PM', value: '12:00' },
  { label: '2:00 PM', value: '14:00' },
  { label: '4:00 PM', value: '16:00' },
  { label: '6:00 PM', value: '18:00' },
] as const;

export function getNextWeekDateKey(reference = startOfLocalDay()): string {
  return toDateKey(addDays(startOfWeek(reference), 7));
}

export function getQuickDateOptions(reference = startOfLocalDay()) {
  return [
    { label: 'Today', value: toDateKey(reference) },
    { label: 'Tomorrow', value: toDateKey(addDays(reference, 1)) },
    { label: 'Next week', value: getNextWeekDateKey(reference) },
  ];
}

export function isQuickDateValue(dateKey: string | null, reference = startOfLocalDay()): boolean {
  if (!dateKey) return false;
  return getQuickDateOptions(reference).some((option) => option.value === dateKey);
}

export function formatDateLabel(dateKey: string | null): string | null {
  if (!dateKey) return null;
  const date = parseDateKey(dateKey);
  const today = startOfLocalDay();
  if (toDateKey(date) === toDateKey(today)) return 'Today';
  if (toDateKey(date) === toDateKey(addDays(today, 1))) return 'Tomorrow';
  return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatTimeDisplay(time: string | null): string | null {
  if (!time) return null;
  const [hours, minutes] = time.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes ?? 0, 0, 0);
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function dateFromTimeValue(time: string | null, reference = new Date()): Date {
  const date = new Date(reference);
  if (!time) {
    date.setHours(9, 0, 0, 0);
    return date;
  }
  const [hours, minutes] = time.split(':').map(Number);
  date.setHours(hours, minutes ?? 0, 0, 0);
  return date;
}

export function timeValueFromDate(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function normalizeTimeValue(time: string): string | null {
  const match = time.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function formatDurationLabel(minutes: number | null): string | null {
  if (!minutes) return null;
  if (minutes < 60) return `${minutes} min`;
  if (minutes % 60 === 0) return minutes === 60 ? '1 hour' : `${minutes / 60} hours`;
  return `${minutes} min`;
}

export function mapPriorityToDb(priority: CreateTaskPriority): 'low' | 'medium' | 'high' {
  return priority === 'urgent' ? 'high' : priority;
}

export function getReminderLabel(option: ReminderOption | null): string | null {
  if (!option) return null;
  return REMINDER_OPTIONS.find((entry) => entry.value === option)?.label ?? null;
}
