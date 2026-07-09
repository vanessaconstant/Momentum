import type { Ionicons } from '@expo/vector-icons';

import type { Task } from '@/types/entities';

export type TaskGroupId = 'today' | 'comingSoon' | 'nextWeek' | 'comingLater' | 'moreTasks';

export interface TaskListItem {
  id: string;
  title: string;
  subtitle: string | null;
  scheduledFor: string | null;
  scheduledTime: string | null;
  priority: Task['priority'];
  status: Task['status'];
  projectId: string | null;
  goalId: string | null;
  category: string | null;
  iconKey: string | null;
  iconColor: string | null;
  projectTitle?: string | null;
}

export interface TaskGroupMeta {
  id: TaskGroupId;
  title: string;
  subtitle: string;
  emptyMessage: string;
  icon: keyof typeof Ionicons.glyphMap;
}

export interface GroupedTasks {
  today: TaskListItem[];
  comingSoon: TaskListItem[];
  nextWeek: TaskListItem[];
  comingLater: TaskListItem[];
  moreTasks: TaskListItem[];
}

export interface TaskGroupDefinition extends TaskGroupMeta {
  tasks: TaskListItem[];
  count: number;
}
