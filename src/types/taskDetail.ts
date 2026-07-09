import type { CreateTaskFormState } from '@/types/createTask';
import type { TaskCategory } from '@/lib/taskIconMap';
import type { Task } from '@/types/entities';

export type RepeatOption =
  | 'never'
  | 'daily'
  | 'weekdays'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'custom';

export type TaskDetailStatus = Task['status'];

export interface SubtaskItem {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskDetailFormState extends CreateTaskFormState {
  category: TaskCategory | null;
  categoryManuallySet: boolean;
  repeat: RepeatOption;
  subtasks: SubtaskItem[];
}

export type TaskDetailSheet =
  | 'date'
  | 'time'
  | 'duration'
  | 'location'
  | 'priority'
  | 'tags'
  | 'notes'
  | 'project'
  | 'reminder'
  | 'repeat'
  | 'status'
  | 'icon'
  | null;

export const DEFAULT_TASK_DETAIL_FORM: TaskDetailFormState = {
  taskType: 'standalone',
  title: '',
  projectId: null,
  scheduledFor: null,
  scheduledTime: null,
  estimatedMinutes: null,
  location: null,
  priority: 'medium',
  tags: [],
  notes: '',
  reminderEnabled: false,
  reminderOption: null,
  aiPlanningEnabled: false,
  category: null,
  categoryManuallySet: false,
  repeat: 'never',
  subtasks: [],
};
