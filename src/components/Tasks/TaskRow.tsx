import { Ionicons } from '@expo/vector-icons';
import { Alert, Pressable, Text, View } from 'react-native';

import { TaskIcon } from '@/components/TaskIcon';
import {
  formatTaskRowScheduleLabel,
  getTaskPriorityColor,
  toTaskIconInput,
} from '@/lib/taskPresentation';
import { useTheme } from '@/styles/createTheme';
import type { TaskListItem } from '@/types/tasks';

interface TaskRowProps {
  task: TaskListItem;
  checked?: boolean;
  showDivider?: boolean;
  onPress?: () => void;
  onToggleComplete?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

const CHECKBOX_SIZE = 20;

function TaskPriorityDot({ priority }: { priority: TaskListItem['priority'] }) {
  return (
    <View
      style={{
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: getTaskPriorityColor(priority),
        flexShrink: 0,
      }}
    />
  );
}

export function TaskRow({
  task,
  checked = false,
  showDivider = false,
  onPress,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskRowProps) {
  const theme = useTheme();
  const scheduleLabel = formatTaskRowScheduleLabel(task);

  const handleOverflow = () => {
    const options: { text: string; style?: 'cancel' | 'destructive'; onPress?: () => void }[] = [];

    if (onEdit) {
      options.push({ text: 'Edit', onPress: onEdit });
    }
    if (onDelete) {
      options.push({ text: 'Delete', style: 'destructive', onPress: onDelete });
    }
    if (options.length === 0 && onPress) {
      options.push({ text: 'View details', onPress });
    }
    options.push({ text: 'Cancel', style: 'cancel' });

    Alert.alert(task.title, undefined, options);
  };

  return (
    <View
      style={{
        borderBottomWidth: showDivider ? 1 : 0,
        borderBottomColor: theme.colors.border,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: theme.spacing.sm,
          paddingVertical: theme.spacing.sm,
        }}
      >
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked }}
          accessibilityLabel={checked ? 'Mark task incomplete' : 'Mark task complete'}
          hitSlop={10}
          onPress={onToggleComplete}
          style={{
            width: CHECKBOX_SIZE,
            height: CHECKBOX_SIZE,
            borderRadius: CHECKBOX_SIZE / 2,
            borderWidth: 1.5,
            borderColor: checked ? theme.colors.primary : theme.colors.borderStrong,
            backgroundColor: checked ? theme.colors.primary : theme.colors.transparent,
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 5,
          }}
        >
          {checked ? <Ionicons color={theme.colors.textOnPrimary} name="checkmark" size={12} /> : null}
        </Pressable>

        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
            <Pressable
              onPress={onPress}
              style={({ pressed }) => ({
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.spacing.sm,
                opacity: pressed ? 0.85 : 1,
                minWidth: 0,
              })}
            >
              <TaskIcon task={toTaskIconInput(task)} size={16} boxSize={30} />

              <Text
                numberOfLines={1}
                style={{
                  flex: 1,
                  ...theme.typography.bodySmall,
                  fontWeight: theme.fontWeight.semibold,
                  color: checked ? theme.colors.textMuted : theme.colors.textPrimary,
                  textDecorationLine: checked ? 'line-through' : 'none',
                }}
              >
                {task.title}
              </Text>
            </Pressable>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, flexShrink: 0 }}>
              {scheduleLabel ? (
                <Text
                  numberOfLines={1}
                  style={{
                    ...theme.typography.caption,
                    textTransform: 'none',
                    fontSize: 11,
                    color: theme.colors.primary,
                  }}
                >
                  {scheduleLabel}
                </Text>
              ) : null}

              <TaskPriorityDot priority={task.priority} />

              <Pressable accessibilityLabel="Task options" hitSlop={10} onPress={handleOverflow}>
                <Ionicons color={theme.colors.textMuted} name="ellipsis-horizontal" size={16} />
              </Pressable>
            </View>
          </View>

          {task.subtitle ? (
            <Text
              numberOfLines={1}
              style={{
                marginLeft: 30 + theme.spacing.sm,
                ...theme.typography.caption,
                textTransform: 'none',
                color: theme.colors.textSecondary,
              }}
            >
              {task.subtitle}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}
