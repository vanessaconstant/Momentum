import { formatDateLabel, formatDurationLabel, formatTimeDisplay, getReminderLabel } from '@/lib/createTaskOptions';
import { parseDateKey } from '@/lib/dateUtils';
import type { Task } from '@/types/entities';
import type { TaskDetailFormState } from '@/types/taskDetail';

export const TASK_STATUS_LABELS: Record<Task['status'], string> = {
  inbox: 'Inbox',
  scheduled: 'To Do',
  in_progress: 'In Progress',
  completed: 'Completed',
  later: 'Later',
  backlog: 'Backlog',
  moved: 'Moved',
  removed: 'Removed',
};

export const REPEAT_LABELS: Record<TaskDetailFormState['repeat'], string> = {
  never: 'Does not repeat',
  daily: 'Daily',
  weekdays: 'Weekdays',
  weekly: 'Weekly',
  monthly: 'Monthly',
  yearly: 'Yearly',
  custom: 'Custom',
};

export function formatTaskDateTimeLabel(form: Pick<TaskDetailFormState, 'scheduledFor' | 'scheduledTime'>): string {
  if (!form.scheduledFor) return 'No date set';
  const dateLabel = formatDateLabel(form.scheduledFor);
  const timeLabel = formatTimeDisplay(form.scheduledTime);
  if (!dateLabel) return 'No date set';
  if (timeLabel) return `${dateLabel} at ${timeLabel}`;
  return dateLabel;
}

export function formatTaskDueQuickLabel(form: Pick<TaskDetailFormState, 'scheduledFor' | 'scheduledTime'>): {
  primary: string;
  secondary?: string;
} {
  if (!form.scheduledFor) return { primary: 'No date' };
  const date = parseDateKey(form.scheduledFor);
  const dateLabel = date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  const timeLabel = formatTimeDisplay(form.scheduledTime);
  return timeLabel ? { primary: dateLabel, secondary: timeLabel } : { primary: dateLabel };
}

export function formatDurationQuickLabel(minutes: number | null): string {
  return formatDurationLabel(minutes) ?? 'Not set';
}

export function formatPriorityQuickLabel(priority: TaskDetailFormState['priority']): string {
  if (priority === 'urgent') return 'Urgent';
  if (priority === 'high') return 'High';
  if (priority === 'low') return 'Low';
  return 'Medium';
}

export function formatReminderQuickLabel(
  enabled: boolean,
  option: TaskDetailFormState['reminderOption'],
): string {
  if (!enabled || !option) return 'None';
  return getReminderLabel(option) ?? 'None';
}

export function getHeroSubtitle(notes: string): string | null {
  const trimmed = notes.trim();
  if (!trimmed) return null;
  const firstParagraph = trimmed.split('\n\n')[0]?.trim();
  if (!firstParagraph) return null;
  return firstParagraph.length > 120 ? `${firstParagraph.slice(0, 117)}…` : firstParagraph;
}

export function formatActivityTimestamp(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
