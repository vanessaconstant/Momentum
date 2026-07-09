import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { TaskIcon } from '@/components/TaskIcon';
import { buildTaskIconInput } from '@/lib/taskIconMap';
import { useTheme } from '@/styles/createTheme';
import type { CalendarItem } from '@/types/calendar';

const TYPE_ICONS: Record<Exclude<CalendarItem['type'], 'task'>, keyof typeof Ionicons.glyphMap> = {
  habit: 'leaf-outline',
  routine: 'repeat-outline',
  event: 'calendar-outline',
  milestone: 'flag-outline',
};

interface CalendarItemCardProps {
  item: CalendarItem;
  onPress?: () => void;
  onReschedule?: () => void;
  compact?: boolean;
}

export function CalendarItemCard({ item, onPress, onReschedule, compact = false }: CalendarItemCardProps) {
  const theme = useTheme();
  const taskIconInput =
    item.type === 'task'
      ? buildTaskIconInput(
          {
            title: item.title,
            category: item.category,
            icon_key: item.iconKey,
            icon_color: item.iconColor,
          },
          item.linkedProjectTitle,
        )
      : null;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onReschedule}
      style={{
        padding: compact ? theme.spacing.sm : theme.spacing.md,
        borderRadius: theme.radii.lg,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        gap: compact ? theme.spacing.xxs : theme.spacing.xs,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.md }}>
        {!compact && item.timeLabel ? (
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted, width: 72 }}>
            {item.timeLabel}
          </Text>
        ) : null}
        <View style={{ flex: 1, gap: theme.spacing.xxs }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
            {taskIconInput ? (
              <TaskIcon task={taskIconInput} size={14} boxSize={26} />
            ) : item.type !== 'task' ? (
              <Ionicons color={theme.colors.primary} name={TYPE_ICONS[item.type]} size={16} />
            ) : null}
            <Text
              style={{
                ...theme.typography.body,
                fontWeight: theme.fontWeight.medium,
                color: theme.colors.textPrimary,
                flex: 1,
              }}
            >
              {item.title}
            </Text>
            {onReschedule ? (
              <Pressable hitSlop={8} onPress={onReschedule}>
                <Ionicons color={theme.colors.textMuted} name="calendar-outline" size={16} />
              </Pressable>
            ) : null}
          </View>
          {item.subtitle ? (
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
              {item.subtitle}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}
