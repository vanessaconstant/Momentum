import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { RoutineTimelineCard } from '@/components/Today/RoutineTimelineCard';
import { TaskIcon } from '@/components/TaskIcon';
import { useTheme } from '@/styles/createTheme';
import type { TodayScheduleItem } from '@/lib/todayScheduleBuilder';

interface ScheduleTimelineProps {
  items: TodayScheduleItem[];
  onAdjustDayPress?: () => void;
  onItemPress?: (item: TodayScheduleItem) => void;
  onItemReschedule?: (item: TodayScheduleItem) => void;
  onRoutineOpen?: (routineId: string) => void;
}

export function ScheduleTimeline({
  items,
  onAdjustDayPress,
  onItemPress,
  onItemReschedule,
  onRoutineOpen,
}: ScheduleTimelineProps) {
  const theme = useTheme();

  return (
    <View
      style={{
        marginHorizontal: theme.spacing.md,
        borderRadius: theme.radii.xl,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        paddingTop: theme.spacing.lg,
        paddingRight: theme.spacing.lg,
        paddingBottom: theme.spacing.lg,
        paddingLeft: theme.spacing.sm,
        gap: theme.spacing.lg,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>TODAY&apos;S SCHEDULE</Text>
        <Pressable
          onPress={onAdjustDayPress}
          style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}
        >
          <Ionicons color={theme.colors.primary} name="options-outline" size={16} />
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.primary }}>Adjust day</Text>
        </Pressable>
      </View>

      <View style={{ gap: theme.spacing.lg }}>
        {items.map((item, index) => (
          <View key={item.id} style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
            <View style={{ width: 56, alignItems: 'flex-end', paddingTop: 2 }}>
              <Text
                style={{
                  ...theme.typography.caption,
                  fontSize: 11,
                  textTransform: 'none',
                  color: item.kind === 'routine' ? theme.colors.primary : theme.colors.textMuted,
                }}
              >
                {item.timeLabel}
              </Text>
            </View>
            <View style={{ alignItems: 'center', width: 12 }}>
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: item.isActive ? theme.colors.primary : theme.colors.borderStrong,
                  marginTop: 4,
                }}
              />
              {index < items.length - 1 ? (
                <View style={{ flex: 1, width: 2, backgroundColor: theme.colors.border, marginVertical: 4 }} />
              ) : null}
            </View>
            <View style={{ flex: 1, paddingBottom: theme.spacing.sm }}>
              {item.kind === 'routine' && item.routine ? (
                <RoutineTimelineCard
                  routine={item.routine}
                  defaultExpanded={item.routine.slot !== 'night'}
                  onOpenDetail={() => onRoutineOpen?.(item.routine!.id)}
                />
              ) : (
                <TimelineRow
                  item={item}
                  onPress={() => onItemPress?.(item)}
                  onReschedule={item.kind === 'timeline' ? () => onItemReschedule?.(item) : undefined}
                />
              )}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function TimelineRow({
  item,
  onPress,
  onReschedule,
}: {
  item: TodayScheduleItem;
  onPress?: () => void;
  onReschedule?: () => void;
}) {
  const theme = useTheme();
  const isPrompt = item.kind === 'prompt';

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onReschedule}
      style={{
        flexDirection: 'row',
        gap: theme.spacing.md,
        alignItems: 'flex-start',
        opacity: isPrompt ? 0.9 : 1,
      }}
    >
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: 17,
          backgroundColor: item.taskIcon ? undefined : theme.colors.backgroundSecondary,
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {item.taskIcon ? (
          <TaskIcon task={item.taskIcon} size={16} boxSize={34} style={{ borderRadius: 17 }} />
        ) : (
          <Ionicons color={item.iconColor} name={item.icon} size={18} />
        )}
      </View>
      <View style={{ flex: 1, gap: 2, minWidth: 0 }}>
        <Text
          style={{
            ...theme.typography.body,
            fontWeight: theme.fontWeight.semibold,
            color: item.isActive ? theme.colors.primary : theme.colors.textPrimary,
          }}
        >
          {item.title}
        </Text>
        {item.subtitle ? (
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>{item.subtitle}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}
