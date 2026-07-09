import { useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import {
  TaskGroupCard,
  TasksFilterSheet,
  TasksHeader,
  TasksMoreSheet,
  TasksSearchSheet,
  type TaskSortOption,
} from '@/components/Tasks';
import { useGoals, useProjects, useTasks } from '@/hooks/queries';
import { useTaskRowActions } from '@/hooks/useTaskRowActions';
import { buildTaskGroups } from '@/lib/taskGrouping';
import { useTheme } from '@/styles/createTheme';
import type { TaskGroupId, TaskListItem } from '@/types/tasks';

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 } as const;

function sortTasks(tasks: TaskListItem[], sortBy: TaskSortOption): TaskListItem[] {
  const next = [...tasks];
  switch (sortBy) {
    case 'priority':
      return next.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
    case 'title':
      return next.sort((a, b) => a.title.localeCompare(b.title));
    case 'created':
      return next;
    case 'dueDate':
    default:
      return next.sort((a, b) => {
        if (!a.scheduledFor && !b.scheduledFor) return 0;
        if (!a.scheduledFor) return 1;
        if (!b.scheduledFor) return -1;
        return a.scheduledFor.localeCompare(b.scheduledFor);
      });
  }
}

function filterTasksByQuery(tasks: TaskListItem[], query: string): TaskListItem[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return tasks;
  return tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(trimmed) ||
      task.subtitle?.toLowerCase().includes(trimmed),
  );
}

export default function TasksScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { data: tasks = [], isLoading, refetch, isRefetching } = useTasks();
  const { data: projects = [] } = useProjects();
  const { data: goals = [] } = useGoals();
  const { toggleComplete, editTask, confirmDeleteTask } = useTaskRowActions();

  const [searchOpen, setSearchOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<TaskSortOption>('dueDate');

  const projectMap = useMemo(() => new Map(projects.map((project) => [project.id, project])), [projects]);
  const goalMap = useMemo(() => new Map(goals.map((goal) => [goal.id, goal])), [goals]);

  const groups = useMemo(() => {
    const built = buildTaskGroups(tasks, projectMap, goalMap);
    if (!searchQuery.trim()) {
      return built.map((group) => ({ ...group, tasks: sortTasks(group.tasks, sortBy) }));
    }
    return built.map((group) => ({
      ...group,
      tasks: sortTasks(filterTasksByQuery(group.tasks, searchQuery), sortBy),
      count: filterTasksByQuery(group.tasks, searchQuery).length,
    }));
  }, [tasks, projectMap, goalMap, searchQuery, sortBy]);

  const openTask = (taskId: string) => {
    router.push(`/task/${taskId}`);
  };

  const openGroup = (groupId: TaskGroupId) => {
    router.push(`/tasks/group/${groupId}`);
  };

  const handleToggleComplete = (taskId: string) => {
    const task = tasks.find((entry) => entry.id === taskId);
    if (task) toggleComplete(task);
  };

  const handleDelete = (taskId: string) => {
    const task = tasks.find((entry) => entry.id === taskId);
    if (task) confirmDeleteTask(task);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top']}>
      <ScrollView
        contentContainerStyle={{
          paddingBottom: 120,
          gap: theme.spacing.lg,
          paddingTop: theme.spacing.md,
        }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={theme.colors.primary} />}
      >
        <TasksHeader
          showMoreDot
          onSearchPress={() => setSearchOpen(true)}
          onFilterPress={() => setFilterOpen(true)}
          onMorePress={() => setMoreOpen(true)}
        />

        {isLoading ? (
          <ActivityIndicator color={theme.colors.primary} style={{ marginTop: theme.spacing.xl }} />
        ) : (
          <View style={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.lg }}>
            {groups.map((group) => (
              <TaskGroupCard
                key={group.id}
                group={group}
                onHeaderPress={() => openGroup(group.id)}
                onTaskPress={openTask}
                onToggleComplete={handleToggleComplete}
                onEditTask={editTask}
                onDeleteTask={handleDelete}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <TasksSearchSheet
        visible={searchOpen}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        onClose={() => setSearchOpen(false)}
      />
      <TasksFilterSheet visible={filterOpen} sortBy={sortBy} onSortChange={setSortBy} onClose={() => setFilterOpen(false)} />
      <TasksMoreSheet visible={moreOpen} onClose={() => setMoreOpen(false)} />
    </SafeAreaView>
  );
}
