import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { TaskCheckbox } from '@/components/TaskCheckbox';
import { TaskIcon } from '@/components/TaskIcon';
import { buildTaskIconInput } from '@/lib/taskIconMap';
import { useTheme } from '@/styles/createTheme';
import type { TodayTimelineItem } from '@/types/today';

interface TimelineListProps {
  items: TodayTimelineItem[];
  onItemPress?: (item: TodayTimelineItem) => void;
}

const EVENT_ICONS: Record<TodayTimelineItem['eventType'], keyof typeof Ionicons.glyphMap> = {
  task: 'checkbox-outline',
  habit: 'leaf-outline',
  routine: 'repeat-outline',
  event: 'calendar-outline',
};

export function TimelineList({ items, onItemPress }: TimelineListProps) {
  const theme = useTheme();

  if (items.length === 0) return null;

  return (
    <View style={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.none }}>
      {items.map((item, index) => (
        <View key={item.id} style={{ flexDirection: 'row', gap: theme.spacing.md }}>
          <View style={{ width: 64, alignItems: 'flex-end', paddingTop: theme.spacing.md }}>
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>{item.timeLabel}</Text>
          </View>
          <View style={{ alignItems: 'center', width: 20 }}>
            <View
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor:
                  item.eventType === 'routine'
                    ? theme.colors.success
                    : item.eventType === 'habit'
                      ? theme.colors.success
                      : item.eventType === 'task'
                        ? theme.colors.primary
                        : theme.colors.borderStrong,
                marginTop: 14,
              }}
            />
            {index < items.length - 1 ? (
              <View style={{ flex: 1, width: 2, backgroundColor: theme.colors.border, marginVertical: 4 }} />
            ) : null}
          </View>
          <View style={{ flex: 1, paddingBottom: theme.spacing.lg }}>
            <TimelineCard item={item} onPress={onItemPress ? () => onItemPress(item) : undefined} />
          </View>
        </View>
      ))}
    </View>
  );
}

function TimelineCard({ item, onPress }: { item: TodayTimelineItem; onPress?: () => void }) {
  const theme = useTheme();
  const accentColor =
    item.eventType === 'routine' || item.eventType === 'habit'
      ? theme.colors.success
      : item.eventType === 'task'
        ? theme.colors.primary
        : theme.colors.borderStrong;

  const content = (
    <View
      style={{
        padding: theme.spacing.md,
        borderRadius: theme.radii.lg,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderLeftWidth: 3,
        borderLeftColor: accentColor,
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: theme.spacing.md,
      }}
    >
      {item.eventType === 'task' ? (
        <>
          <TaskCheckbox checked={item.completed} label="" containerStyle={{ paddingVertical: 0 }} />
          <TaskIcon
            task={buildTaskIconInput(
              {
                title: item.title,
                category: item.category,
                icon_key: item.iconKey,
                icon_color: item.iconColor,
              },
              item.projectTitle,
            )}
            size={14}
            boxSize={26}
          />
        </>
      ) : (
        <View style={{ width: 22, alignItems: 'center', paddingTop: 2 }}>
          <Ionicons color={accentColor} name={EVENT_ICONS[item.eventType]} size={18} />
        </View>
      )}
      <View style={{ flex: 1, gap: theme.spacing.xxs }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, flexWrap: 'wrap' }}>
          <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.medium, color: theme.colors.textPrimary, flex: 1 }}>
            {item.title}
          </Text>
          {item.relationshipBadge ? (
            <View
              style={{
                paddingHorizontal: theme.spacing.sm,
                paddingVertical: 2,
                borderRadius: theme.radii.full,
                backgroundColor: theme.colors.primaryMuted,
              }}
            >
              <Text style={{ ...theme.typography.caption, fontSize: 10, textTransform: 'none', color: theme.colors.primary }}>
                {item.relationshipBadge}
              </Text>
            </View>
          ) : null}
        </View>
        {item.projectTitle ? (
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
            {item.projectTitle}
            {item.goalTitle ? ` · ${item.goalTitle}` : ''}
          </Text>
        ) : item.goalTitle ? (
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>{item.goalTitle}</Text>
        ) : null}
        {item.routineStepCount ? (
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
            {item.routineStepCount} steps
          </Text>
        ) : null}
      </View>
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
      {content}
    </Pressable>
  );
}
