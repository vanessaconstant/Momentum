import {
  addDays,
  combineDateAndTime,
  formatTimeLabel,
  isSameLocalDay,
  parseDateKey,
  startOfLocalDay,
  toDateKey,
} from '@/lib/dateUtils';
import type { TaskListItem } from '@/types/tasks';

export { buildTaskIconInput, getTaskIcon, type TaskIconInput, type TaskIconResult } from '@/lib/taskIconMap';

export const TASK_PRIORITY_COLORS: Record<TaskListItem['priority'], string> = {
  low: '#94A3B8',
  medium: '#FB923C',
  high: '#F87171',
};

export function getTaskPriorityColor(priority: TaskListItem['priority']): string {
  return TASK_PRIORITY_COLORS[priority];
}

export function formatTaskTimeLabel(task: Pick<TaskListItem, 'scheduledFor' | 'scheduledTime'>): string | null {
  if (!task.scheduledTime) return null;
  const dateKey = task.scheduledFor ?? toDateKey(startOfLocalDay());
  const date = combineDateAndTime(dateKey, task.scheduledTime);
  return formatTimeLabel(date);
}

export function formatTaskDueLabel(
  task: Pick<TaskListItem, 'scheduledFor' | 'scheduledTime'>,
  reference = startOfLocalDay(),
): string | null {
  if (!task.scheduledFor) return null;

  const taskDate = parseDateKey(task.scheduledFor);
  const timeLabel = formatTaskTimeLabel(task);

  if (isSameLocalDay(taskDate, reference)) {
    return timeLabel ?? 'Today';
  }

  const tomorrow = addDays(reference, 1);
  if (isSameLocalDay(taskDate, tomorrow)) {
    return timeLabel ? `Tomorrow · ${timeLabel}` : 'Tomorrow';
  }

  const dayLabel = taskDate.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return timeLabel ? `${dayLabel} · ${timeLabel}` : dayLabel;
}

export function formatTaskRowScheduleLabel(
  task: Pick<TaskListItem, 'scheduledFor' | 'scheduledTime'>,
  reference = startOfLocalDay(),
): string | null {
  if (!task.scheduledFor) return null;

  const taskDate = parseDateKey(task.scheduledFor);
  if (isSameLocalDay(taskDate, reference)) {
    return formatTaskTimeLabel(task);
  }

  return taskDate.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatUndatedLabel(): string {
  return 'No date';
}

export function toTaskIconInput(task: Pick<TaskListItem, 'title' | 'category' | 'iconKey' | 'iconColor' | 'projectTitle' | 'subtitle'>) {
  return {
    title: task.title,
    category: task.category,
    iconKey: task.iconKey,
    iconColor: task.iconColor,
    projectTitle: task.projectTitle ?? task.subtitle?.split(' · ')[0] ?? null,
  };
}
