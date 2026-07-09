import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { TaskIcon } from '@/components/TaskIcon';
import {
  getCalendarBlockAccent,
  getItemTimeRangeLabel,
  isItemCompleted,
  isMicroCalendarBlock,
  isShortCalendarBlock,
} from '@/lib/calendarLayout';
import { buildTaskIconInput } from '@/lib/taskIconMap';
import { useTheme } from '@/styles/createTheme';
import type { CalendarItem } from '@/types/calendar';

const TYPE_ICONS: Record<Exclude<CalendarItem['type'], 'task'>, keyof typeof Ionicons.glyphMap> = {
  habit: 'leaf-outline',
  routine: 'repeat-outline',
  event: 'calendar-outline',
  milestone: 'flag-outline',
};

interface CalendarTimeBlockProps {
  item: CalendarItem;
  blockHeight?: number;
  compact?: boolean;
  fillContainer?: boolean;
  weekCell?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
}

export function CalendarTimeBlock({
  item,
  blockHeight,
  compact = false,
  fillContainer = false,
  weekCell = false,
  onPress,
  onLongPress,
}: CalendarTimeBlockProps) {
  const theme = useTheme();
  const accent = getCalendarBlockAccent(item);
  const completed = isItemCompleted(item);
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

  const timeLabel = getItemTimeRangeLabel(item);
  const isShortBlock = isShortCalendarBlock(item, blockHeight);
  const isMicroBlock = isMicroCalendarBlock(item, blockHeight);
  const showInterval = !weekCell && !item.allDay && Boolean(item.startAt);
  const isDayTimelineCell = fillContainer && !weekCell;
  const cellPadding = weekCell ? 2 : isShortBlock ? 0 : compact ? theme.spacing.sm : theme.spacing.md;
  const titleFontSize = weekCell ? 11 : isMicroBlock ? 8 : isShortBlock ? 9 : compact ? 12 : 13;
  const timeFontSize = isMicroBlock ? 8 : isShortBlock ? 8 : compact ? 10 : 11;
  const iconSize = 14;
  const iconBox = 28;
  const titleLines = weekCell && blockHeight ? Math.max(1, Math.floor((blockHeight - 6) / 14)) : 1;

  const weekCellContent = weekCell ? (
    <View
      style={{
        flex: fillContainer ? 1 : undefined,
        justifyContent: 'center',
        paddingHorizontal: 3,
        paddingVertical: 2,
        minHeight: fillContainer ? '100%' : undefined,
        width: '100%',
      }}
    >
      <Text
        numberOfLines={titleLines}
        style={{
          width: '100%',
          fontSize: titleFontSize,
          fontWeight: theme.fontWeight.semibold,
          color: theme.colors.textPrimary,
          textDecorationLine: completed ? 'line-through' : 'none',
        }}
      >
        {item.title}
      </Text>
    </View>
  ) : null;

  const titleTimeRow = (
    <View
      style={{
        flex: isDayTimelineCell && fillContainer ? 1 : undefined,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: theme.spacing.xs,
        minWidth: 0,
        minHeight: fillContainer ? '100%' : undefined,
        paddingHorizontal: isDayTimelineCell ? 4 : 0,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1, minWidth: 0 }}>
        {!isShortBlock && !weekCell && taskIconInput ? (
          <TaskIcon task={taskIconInput} size={iconSize} boxSize={iconBox} />
        ) : !isShortBlock && !weekCell && item.type !== 'task' ? (
          <View
            style={{
              width: iconBox,
              height: iconBox,
              borderRadius: theme.radii.sm,
              backgroundColor: theme.colors.backgroundSecondary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons color={accent.accent} name={TYPE_ICONS[item.type]} size={iconSize} />
          </View>
        ) : null}
        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            fontSize: titleFontSize,
            fontWeight: theme.fontWeight.semibold,
            color: theme.colors.textPrimary,
            textDecorationLine: completed ? 'line-through' : 'none',
          }}
        >
          {item.title}
        </Text>
      </View>
      {showInterval ? (
        <Text
          numberOfLines={1}
          style={{
            flexShrink: 0,
            fontSize: timeFontSize,
            fontWeight: theme.fontWeight.regular,
            color: theme.colors.textMuted,
            textTransform: 'none',
            textAlign: 'right',
            paddingRight: theme.spacing.sm,
          }}
        >
          {timeLabel}
        </Text>
      ) : null}
    </View>
  );

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={{
        borderRadius: 0,
        backgroundColor: accent.background,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderLeftWidth: 3,
        borderLeftColor: accent.accent,
        paddingTop: cellPadding,
        paddingBottom: cellPadding,
        paddingLeft: isShortBlock ? 2 : cellPadding,
        paddingRight: isDayTimelineCell || weekCell ? 4 : 0,
        opacity: completed ? 0.75 : 1,
        justifyContent: 'center',
        ...(fillContainer ? { flex: 1, height: '100%', overflow: 'hidden' } : {}),
      }}
    >
      {weekCell ? (
        weekCellContent
      ) : isDayTimelineCell ? (
        titleTimeRow
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
          <View style={{ flex: 1, gap: 2, minWidth: 0 }}>
            {titleTimeRow}
            {item.subtitle ? (
              <Text
                numberOfLines={1}
                style={{ ...theme.typography.caption, textTransform: 'none', color: theme.colors.textSecondary }}
              >
                {item.subtitle}
              </Text>
            ) : null}
          </View>
          {completed ? (
            <View
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                backgroundColor: theme.colors.primaryMuted,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons color={theme.colors.primary} name="checkmark" size={14} />
            </View>
          ) : null}
        </View>
      )}
    </Pressable>
  );
}
