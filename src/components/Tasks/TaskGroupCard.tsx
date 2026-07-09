import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { formatGroupHeading, getTodayPreviewLimit } from '@/lib/taskGrouping';
import { useTheme } from '@/styles/createTheme';
import type { TaskGroupDefinition } from '@/types/tasks';

import { TaskCountBadge } from './TaskCountBadge';
import { TodayTaskList } from './TodayTaskList';

interface TaskGroupCardProps {
  group: TaskGroupDefinition;
  onHeaderPress: () => void;
  onTaskPress: (taskId: string) => void;
  onToggleComplete?: (taskId: string) => void;
  onEditTask?: (taskId: string) => void;
  onDeleteTask?: (taskId: string) => void;
}

export function TaskGroupCard({
  group,
  onHeaderPress,
  onTaskPress,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
}: TaskGroupCardProps) {
  const theme = useTheme();
  const heading = formatGroupHeading(group.title, group.subtitle);

  return (
    <View
      style={{
        borderRadius: theme.radii['2xl'],
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        padding: theme.spacing.lg,
        gap: theme.spacing.sm,
        ...theme.shadows.md,
      }}
    >
      <Pressable
        onPress={onHeaderPress}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.sm,
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <Text
          style={{
            flex: 1,
            ...theme.typography.bodySmall,
            fontWeight: theme.fontWeight.semibold,
            color: theme.colors.textSecondary,
            letterSpacing: 0.4,
          }}
        >
          {heading}
        </Text>

        <TaskCountBadge count={group.count} />
        <Ionicons color={theme.colors.textMuted} name="chevron-forward" size={16} />
      </Pressable>

      {group.count === 0 ? (
        <Text style={{ ...theme.typography.caption, textTransform: 'none', color: theme.colors.textMuted, paddingVertical: theme.spacing.xs }}>
          {group.emptyMessage}
        </Text>
      ) : (
        <TodayTaskList
          tasks={group.tasks}
          onTaskPress={(task) => onTaskPress(task.id)}
          onToggleComplete={(task) => onToggleComplete?.(task.id)}
          onEditTask={onEditTask ? (task) => onEditTask(task.id) : undefined}
          onDeleteTask={onDeleteTask ? (task) => onDeleteTask(task.id) : undefined}
          onViewAllPress={group.count > getTodayPreviewLimit() ? onHeaderPress : undefined}
        />
      )}
    </View>
  );
}
