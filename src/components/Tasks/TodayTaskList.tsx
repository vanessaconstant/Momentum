import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { getTodayPreviewLimit } from '@/lib/taskGrouping';
import { useTheme } from '@/styles/createTheme';
import type { TaskListItem } from '@/types/tasks';

import { TaskRow } from './TaskRow';

interface TodayTaskListProps {
  tasks: TaskListItem[];
  onTaskPress: (task: TaskListItem) => void;
  onToggleComplete: (task: TaskListItem) => void;
  onEditTask?: (task: TaskListItem) => void;
  onDeleteTask?: (task: TaskListItem) => void;
  onViewAllPress?: () => void;
}

export function TodayTaskList({
  tasks,
  onTaskPress,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onViewAllPress,
}: TodayTaskListProps) {
  const theme = useTheme();
  const previewLimit = getTodayPreviewLimit();
  const preview = tasks.slice(0, previewLimit);
  const hasMore = Boolean(onViewAllPress) && tasks.length > previewLimit;

  return (
    <View>
      {preview.map((task, index) => (
        <TaskRow
          key={task.id}
          task={task}
          checked={task.status === 'completed'}
          showDivider={index < preview.length - 1}
          onPress={() => onTaskPress(task)}
          onToggleComplete={() => onToggleComplete(task)}
          onEdit={onEditTask ? () => onEditTask(task) : undefined}
          onDelete={onDeleteTask ? () => onDeleteTask(task) : undefined}
        />
      ))}

      {hasMore ? (
        <Pressable
          onPress={onViewAllPress}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: theme.spacing.xs,
            paddingTop: theme.spacing.sm,
          }}
        >
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.primary, fontWeight: theme.fontWeight.semibold }}>
            View all {tasks.length} tasks
          </Text>
          <Ionicons color={theme.colors.primary} name="chevron-forward" size={16} />
        </Pressable>
      ) : null}
    </View>
  );
}
