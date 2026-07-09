export type TaskTypeMode = 'standalone' | 'project';

export type CreateTaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type ReminderOption =
  | 'at_due_time'
  | '10_min_before'
  | '30_min_before'
  | '1_hour_before'
  | '1_day_before'
  | 'custom';

export interface CreateTaskFormState {
  taskType: TaskTypeMode;
  title: string;
  projectId: string | null;
  scheduledFor: string | null;
  scheduledTime: string | null;
  estimatedMinutes: number | null;
  location: string | null;
  priority: CreateTaskPriority;
  tags: string[];
  notes: string;
  reminderEnabled: boolean;
  reminderOption: ReminderOption | null;
  aiPlanningEnabled: boolean;
}

export const DEFAULT_CREATE_TASK_FORM: CreateTaskFormState = {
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
  aiPlanningEnabled: true,
};
