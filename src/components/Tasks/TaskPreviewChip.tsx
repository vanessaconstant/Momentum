import { Pressable, Text } from 'react-native';

import { TaskIcon } from '@/components/TaskIcon';
import { formatTaskDueLabel, formatUndatedLabel, toTaskIconInput } from '@/lib/taskPresentation';
import { useTheme } from '@/styles/createTheme';
import type { TaskListItem } from '@/types/tasks';

interface TaskPreviewChipProps {
  task: TaskListItem;
  onPress?: () => void;
}

export function TaskPreviewChip({ task, onPress }: TaskPreviewChipProps) {
  const theme = useTheme();
  const dueLabel = task.scheduledFor ? formatTaskDueLabel(task) : formatUndatedLabel();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        width: 156,
        padding: theme.spacing.md,
        borderRadius: theme.radii.xl,
        backgroundColor: theme.colors.backgroundSecondary,
        borderWidth: 1,
        borderColor: theme.colors.border,
        gap: theme.spacing.sm,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <TaskIcon task={toTaskIconInput(task)} size={16} boxSize={30} />
      <Text
        numberOfLines={2}
        style={{
          ...theme.typography.bodySmall,
          fontWeight: theme.fontWeight.semibold,
          color: theme.colors.textPrimary,
        }}
      >
        {task.title}
      </Text>
      <Text
        numberOfLines={1}
        style={{
          ...theme.typography.caption,
          textTransform: 'none',
          color: task.scheduledFor ? theme.colors.primary : theme.colors.textMuted,
        }}
      >
        {dueLabel}
      </Text>
    </Pressable>
  );
}
