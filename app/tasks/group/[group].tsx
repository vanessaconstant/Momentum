import { useMemo } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { TaskRow } from '@/components/Tasks';
import { useGoals, useProjects, useTasks } from '@/hooks/queries';
import { useTaskRowActions } from '@/hooks/useTaskRowActions';
import { formatGroupHeading, getTaskGroupById } from '@/lib/taskGrouping';
import { useTheme } from '@/styles/createTheme';
import type { TaskGroupId } from '@/types/tasks';

const GROUP_IDS: TaskGroupId[] = ['today', 'comingSoon', 'nextWeek', 'comingLater', 'moreTasks'];

function isTaskGroupId(value: string): value is TaskGroupId {
  return GROUP_IDS.includes(value as TaskGroupId);
}

export default function TaskGroupScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { group: groupParam } = useLocalSearchParams<{ group: string }>();
  const groupId = groupParam && isTaskGroupId(groupParam) ? groupParam : 'today';

  const { data: tasks = [], isLoading } = useTasks();
  const { data: projects = [] } = useProjects();
  const { data: goals = [] } = useGoals();
  const { toggleComplete, editTask, confirmDeleteTask } = useTaskRowActions();

  const projectMap = useMemo(() => new Map(projects.map((project) => [project.id, project])), [projects]);
  const goalMap = useMemo(() => new Map(goals.map((goal) => [goal.id, goal])), [goals]);

  const group = useMemo(
    () => getTaskGroupById(groupId, tasks, projectMap, goalMap),
    [groupId, tasks, projectMap, goalMap],
  );

  const openTask = (taskId: string) => {
    router.push(`/task/${taskId}`);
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
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.md,
          paddingHorizontal: theme.spacing.lg,
          paddingVertical: theme.spacing.md,
        }}
      >
        <Pressable
          onPress={() => router.back()}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons color={theme.colors.textPrimary} name="chevron-back" size={20} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ ...theme.typography.bodySmall, fontWeight: theme.fontWeight.semibold, color: theme.colors.textSecondary, letterSpacing: 0.4 }}>
            {formatGroupHeading(group.title, group.subtitle)}
          </Text>
        </View>
        <Text style={{ ...theme.typography.bodySmall, color: theme.colors.primary, fontWeight: theme.fontWeight.semibold }}>
          {group.count}
        </Text>
      </View>

      {isLoading ? (
        <ActivityIndicator color={theme.colors.primary} style={{ marginTop: theme.spacing.xl }} />
      ) : group.count === 0 ? (
        <Text style={{ ...theme.typography.body, color: theme.colors.textMuted, padding: theme.spacing.lg }}>
          {group.emptyMessage}
        </Text>
      ) : (
        <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, paddingBottom: 120 }}>
          <View
            style={{
              borderRadius: theme.radii['2xl'],
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
              paddingHorizontal: theme.spacing.lg,
            }}
          >
            {group.tasks.map((task, index) => (
              <TaskRow
                key={task.id}
                task={task}
                checked={task.status === 'completed'}
                showDivider={index < group.tasks.length - 1}
                onPress={() => openTask(task.id)}
                onToggleComplete={() => handleToggleComplete(task.id)}
                onEdit={() => editTask(task.id)}
                onDelete={() => handleDelete(task.id)}
              />
            ))}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
