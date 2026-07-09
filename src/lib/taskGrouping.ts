import {
  addDays,
  endOfWeek,
  formatDayHeading,
  parseDateKey,
  startOfLocalDay,
  startOfWeek,
  toDateKey,
} from '@/lib/dateUtils';
import type { Goal, Project, Task } from '@/types/entities';
import type { GroupedTasks, TaskGroupDefinition, TaskGroupId, TaskGroupMeta, TaskListItem } from '@/types/tasks';

const TODAY_PREVIEW_LIMIT = 5;
const CHIP_PREVIEW_LIMIT = 6;

export const TASK_GROUP_META: Record<TaskGroupId, Omit<TaskGroupMeta, 'subtitle'> & { getSubtitle: () => string }> = {
  today: {
    id: 'today',
    title: 'Today',
    getSubtitle: () => formatDayHeading(startOfLocalDay()),
    emptyMessage: 'Nothing due today.',
    icon: 'sunny-outline',
  },
  comingSoon: {
    id: 'comingSoon',
    title: 'This Week',
    getSubtitle: () => formatWeekRange(getCurrentWeekBounds()),
    emptyMessage: 'Nothing else this week.',
    icon: 'flash-outline',
  },
  nextWeek: {
    id: 'nextWeek',
    title: 'Next Week',
    getSubtitle: () => formatWeekRange(getNextWeekBounds()),
    emptyMessage: 'Nothing planned next week.',
    icon: 'calendar-outline',
  },
  comingLater: {
    id: 'comingLater',
    title: 'Coming Later',
    getSubtitle: () => '2+ weeks out',
    emptyMessage: 'No future tasks yet.',
    icon: 'hourglass-outline',
  },
  moreTasks: {
    id: 'moreTasks',
    title: 'More Tasks',
    getSubtitle: () => 'No date set',
    emptyMessage: 'No undated tasks.',
    icon: 'albums-outline',
  },
};

export const TASK_GROUP_ORDER: TaskGroupId[] = [
  'today',
  'comingSoon',
  'nextWeek',
  'comingLater',
  'moreTasks',
];

function formatWeekRange(bounds: { start: Date; end: Date }): string {
  const sameMonth = bounds.start.getMonth() === bounds.end.getMonth();
  const startLabel = bounds.start.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
  const endLabel = bounds.end.toLocaleDateString(undefined, {
    month: sameMonth ? undefined : 'short',
    day: 'numeric',
  });
  return `${startLabel} – ${endLabel}`;
}

export function formatGroupHeading(title: string, subtitle: string): string {
  return `${title.toUpperCase()} · ${subtitle}`;
}

function getCurrentWeekBounds(reference = startOfLocalDay()) {
  return { start: startOfWeek(reference), end: endOfWeek(reference) };
}

function getNextWeekBounds(reference = startOfLocalDay()) {
  const nextStart = addDays(startOfWeek(reference), 7);
  return { start: nextStart, end: endOfWeek(nextStart) };
}

function isOpenTask(task: Task): boolean {
  return task.status !== 'completed' && task.status !== 'removed';
}

export function toTaskListItem(
  task: Task,
  projectMap: Map<string, Project>,
  goalMap: Map<string, Goal>,
): TaskListItem {
  const project = task.project_id ? projectMap.get(task.project_id) : undefined;
  const goal = task.goal_id
    ? goalMap.get(task.goal_id)
    : project?.goal_id
      ? goalMap.get(project.goal_id)
      : undefined;
  const subtitle = [project?.title, goal?.title].filter(Boolean).join(' · ') || null;

  return {
    id: task.id,
    title: task.title,
    subtitle,
    scheduledFor: task.scheduled_for,
    scheduledTime: task.scheduled_time,
    priority: task.priority,
    status: task.status,
    projectId: task.project_id,
    goalId: task.goal_id,
    category: task.category,
    iconKey: task.icon_key,
    iconColor: task.icon_color,
    projectTitle: project?.title ?? null,
  };
}

export function groupTasks(tasks: TaskListItem[], reference = startOfLocalDay()): GroupedTasks {
  const todayKey = toDateKey(reference);
  const currentWeekEnd = endOfWeek(reference);
  const nextWeek = getNextWeekBounds(reference);
  const comingLaterStart = addDays(nextWeek.end, 1);

  const grouped: GroupedTasks = {
    today: [],
    comingSoon: [],
    nextWeek: [],
    comingLater: [],
    moreTasks: [],
  };

  for (const task of tasks) {
    if (!task.scheduledFor) {
      grouped.moreTasks.push(task);
      continue;
    }

    const taskDate = parseDateKey(task.scheduledFor);
    const taskKey = toDateKey(taskDate);

    if (taskKey === todayKey) {
      grouped.today.push(task);
      continue;
    }

    if (taskDate > reference && taskDate <= currentWeekEnd) {
      grouped.comingSoon.push(task);
      continue;
    }

    if (taskDate >= nextWeek.start && taskDate <= nextWeek.end) {
      grouped.nextWeek.push(task);
      continue;
    }

    if (taskDate >= comingLaterStart) {
      grouped.comingLater.push(task);
    }
  }

  return grouped;
}

export function buildTaskGroups(
  tasks: Task[],
  projectMap: Map<string, Project>,
  goalMap: Map<string, Goal>,
  reference = startOfLocalDay(),
): TaskGroupDefinition[] {
  const openItems = tasks
    .filter(isOpenTask)
    .map((task) => toTaskListItem(task, projectMap, goalMap));

  const grouped = groupTasks(openItems, reference);

  return TASK_GROUP_ORDER.map((id) => {
    const meta = TASK_GROUP_META[id];
    const groupTasksList = grouped[id];
    return {
      id,
      title: meta.title,
      subtitle: meta.getSubtitle(),
      emptyMessage: meta.emptyMessage,
      icon: meta.icon,
      tasks: groupTasksList,
      count: groupTasksList.length,
    };
  });
}

export function getTaskGroupById(
  groupId: TaskGroupId,
  tasks: Task[],
  projectMap: Map<string, Project>,
  goalMap: Map<string, Goal>,
): TaskGroupDefinition {
  const groups = buildTaskGroups(tasks, projectMap, goalMap);
  const group = groups.find((entry) => entry.id === groupId);
  if (!group) {
    const meta = TASK_GROUP_META[groupId];
    return {
      id: groupId,
      title: meta.title,
      subtitle: meta.getSubtitle(),
      emptyMessage: meta.emptyMessage,
      icon: meta.icon,
      tasks: [],
      count: 0,
    };
  }
  return group;
}

export function getTodayPreviewLimit(): number {
  return TODAY_PREVIEW_LIMIT;
}

export function getChipPreviewLimit(): number {
  return CHIP_PREVIEW_LIMIT;
}
