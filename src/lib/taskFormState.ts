import { mapPriorityToDb } from '@/lib/createTaskOptions';
import {
  inferTaskCategory,
  isTaskCategory,
  resolveTaskIconFields,
  type TaskCategory,
} from '@/lib/taskIconMap';
import type { UpdateTaskInput } from '@/schemas';
import type { Task } from '@/types/entities';
import type { CreateTaskPriority, ReminderOption } from '@/types/createTask';
import type { RepeatOption, SubtaskItem, TaskDetailFormState } from '@/types/taskDetail';

const REMINDER_LABELS: Record<string, ReminderOption> = {
  'at due time': 'at_due_time',
  'at_due_time': 'at_due_time',
  '10 min before': '10_min_before',
  '10_min_before': '10_min_before',
  '30 min before': '30_min_before',
  '30_min_before': '30_min_before',
  '1 hour before': '1_hour_before',
  '1_hour_before': '1_hour_before',
  '1 day before': '1_day_before',
  '1_day_before': '1_day_before',
  custom: 'custom',
};

const REPEAT_VALUES = new Set<RepeatOption>([
  'never',
  'daily',
  'weekdays',
  'weekly',
  'monthly',
  'yearly',
  'custom',
]);

function parseReminderValue(raw: string): ReminderOption | null {
  const key = raw.trim().toLowerCase();
  return REMINDER_LABELS[key] ?? null;
}

function parseRepeatValue(raw: string): RepeatOption {
  const value = raw.trim().toLowerCase() as RepeatOption;
  return REPEAT_VALUES.has(value) ? value : 'never';
}

function parseSubtasks(raw: string): SubtaskItem[] {
  try {
    const parsed = JSON.parse(raw) as SubtaskItem[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => typeof item?.title === 'string');
  } catch {
    return [];
  }
}

export function parseTaskDescription(description: string | null | undefined): {
  notes: string;
  location: string | null;
  tags: string[];
  reminderEnabled: boolean;
  reminderOption: ReminderOption | null;
  aiPlanningEnabled: boolean;
  repeat: RepeatOption;
  subtasks: SubtaskItem[];
} {
  if (!description?.trim()) {
    return {
      notes: '',
      location: null,
      tags: [],
      reminderEnabled: false,
      reminderOption: null,
      aiPlanningEnabled: false,
      repeat: 'never',
      subtasks: [],
    };
  }

  const lines = description.split('\n');
  const noteLines: string[] = [];
  let location: string | null = null;
  let tags: string[] = [];
  let reminderEnabled = false;
  let reminderOption: ReminderOption | null = null;
  let aiPlanningEnabled = false;
  let repeat: RepeatOption = 'never';
  let subtasks: SubtaskItem[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('Location:')) {
      location = trimmed.replace(/^Location:\s*/i, '').trim() || null;
      continue;
    }
    if (trimmed.startsWith('Tags:')) {
      tags = trimmed
        .replace(/^Tags:\s*/i, '')
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean);
      continue;
    }
    if (trimmed.startsWith('Reminder:')) {
      const value = trimmed.replace(/^Reminder:\s*/i, '').trim();
      reminderOption = parseReminderValue(value);
      reminderEnabled = Boolean(reminderOption);
      continue;
    }
    if (trimmed.toLowerCase() === 'ai scheduling: enabled') {
      aiPlanningEnabled = true;
      continue;
    }
    if (trimmed.startsWith('Repeat:')) {
      repeat = parseRepeatValue(trimmed.replace(/^Repeat:\s*/i, ''));
      continue;
    }
    if (trimmed.startsWith('Subtasks:')) {
      subtasks = parseSubtasks(trimmed.replace(/^Subtasks:\s*/i, ''));
      continue;
    }
    noteLines.push(line);
  }

  return {
    notes: noteLines.join('\n').trim(),
    location,
    tags,
    reminderEnabled,
    reminderOption,
    aiPlanningEnabled,
    repeat,
    subtasks,
  };
}

export function buildTaskDescription(form: Pick<
  TaskDetailFormState,
  'notes' | 'location' | 'tags' | 'reminderEnabled' | 'reminderOption' | 'aiPlanningEnabled' | 'repeat' | 'subtasks'
>): string | null {
  const parts: string[] = [];
  if (form.notes.trim()) parts.push(form.notes.trim());
  if (form.location) parts.push(`Location: ${form.location}`);
  if (form.tags.length > 0) parts.push(`Tags: ${form.tags.join(', ')}`);
  if (form.reminderEnabled && form.reminderOption) {
    parts.push(`Reminder: ${form.reminderOption}`);
  }
  if (form.aiPlanningEnabled) {
    parts.push('AI scheduling: enabled');
  }
  if (form.repeat !== 'never') {
    parts.push(`Repeat: ${form.repeat}`);
  }
  if (form.subtasks.length > 0) {
    parts.push(`Subtasks: ${JSON.stringify(form.subtasks)}`);
  }
  return parts.length > 0 ? parts.join('\n\n') : null;
}

export function dbPriorityToForm(priority: Task['priority']): CreateTaskPriority {
  return priority;
}

export function taskToFormState(task: Task, projectTitle?: string | null): TaskDetailFormState {
  const parsed = parseTaskDescription(task.description);
  const category = isTaskCategory(task.category) ? task.category : null;

  return {
    taskType: task.project_id ? 'project' : 'standalone',
    title: task.title,
    projectId: task.project_id,
    scheduledFor: task.scheduled_for,
    scheduledTime: task.scheduled_time ? task.scheduled_time.slice(0, 5) : null,
    estimatedMinutes: task.estimated_minutes,
    location: parsed.location,
    priority: dbPriorityToForm(task.priority),
    tags: parsed.tags,
    notes: parsed.notes,
    reminderEnabled: parsed.reminderEnabled,
    reminderOption: parsed.reminderOption,
    aiPlanningEnabled: parsed.aiPlanningEnabled,
    category,
    categoryManuallySet: Boolean(category),
    repeat: parsed.repeat,
    subtasks: parsed.subtasks,
  };
}

export function formToUpdateInput(
  form: TaskDetailFormState,
  projectTitle?: string | null,
  options?: { status?: Task['status'] },
): UpdateTaskInput {
  const iconFields = resolveTaskIconFields({
    title: form.title.trim(),
    category: form.categoryManuallySet ? form.category : null,
    projectTitle,
  });

  const input: UpdateTaskInput = {
    title: form.title.trim(),
    description: buildTaskDescription(form),
    priority: mapPriorityToDb(form.priority),
    project_id: form.projectId,
    goal_id: form.projectId ? undefined : null,
    scheduled_for: form.scheduledFor,
    scheduled_time: form.scheduledTime ? `${form.scheduledTime}:00` : null,
    estimated_minutes: form.estimatedMinutes,
    category: iconFields.category,
    icon_key: iconFields.iconKey,
    icon_color: iconFields.iconColor,
  };

  if (options?.status) {
    input.status = options.status;
    input.completed_at = options.status === 'completed' ? new Date().toISOString() : null;
  }

  return input;
}

export function inferFormCategory(form: TaskDetailFormState, projectTitle?: string | null): TaskCategory {
  if (form.categoryManuallySet && form.category) return form.category;
  if (form.category && isTaskCategory(form.category)) return form.category;
  return inferTaskCategory({ title: form.title, projectTitle });
}
