import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { CalendarTimeBlock } from '@/components/Calendar/CalendarTimeBlock';
import { CurrentTimeIndicator, HourGridLines } from '@/components/Calendar/CurrentTimeIndicator';
import { useOpenReschedule } from '@/hooks/useOpenReschedule';
import {
  buildHourLabels,
  formatHourLabel,
  getCalendarBlockAccent,
  getCurrentTimeMinutes,
  layoutTimedBlocks,
  minutesToTop,
  WEEK_FOCUS_START_HOUR,
  WEEK_TIMELINE_END_HOUR,
  WEEK_TIMELINE_START_HOUR,
  WEEK_VIEWPORT_HOUR_COUNT,
} from '@/lib/calendarLayout';
import { getCalendarItemRoute } from '@/lib/calendarNavigation';
import { groupDayViewItems, groupItemsByDateKey } from '@/lib/calendarView';
import { addDays, formatShortWeekday, parseDateKey, startOfWeek, toDateKey } from '@/lib/dateUtils';
import { formatMinutesLabel } from '@/stores/dayScheduleStore';
import { useTheme } from '@/styles/createTheme';
import { useCalendarStore } from '@/stores/calendarStore';
import type { CalendarItem } from '@/types/calendar';

const TIME_LABEL_WIDTH = 40;
const GRID_GAP = 4;

interface WeekPlannerViewProps {
  items: CalendarItem[];
}

export function WeekPlannerView({ items }: WeekPlannerViewProps) {
  const theme = useTheme();
  const router = useRouter();
  const { openCalendarItem } = useOpenReschedule();
  const scrollRef = useRef<ScrollView>(null);
  const selectedDateKey = useCalendarStore((state) => state.selectedDateKey);
  const setSelectedDate = useCalendarStore((state) => state.setSelectedDate);
  const [gridHeight, setGridHeight] = useState(0);
  const [hasScrolledToFocus, setHasScrolledToFocus] = useState(false);

  const selected = parseDateKey(selectedDateKey);
  const weekStart = startOfWeek(selected);
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart],
  );
  const grouped = useMemo(() => groupItemsByDateKey(items), [items]);
  const todayKey = toDateKey(new Date());

  const timelineAnchorMinutes = WEEK_TIMELINE_START_HOUR * 60;
  const timelineStartMinutes = timelineAnchorMinutes;
  const timelineEndMinutes = WEEK_TIMELINE_END_HOUR * 60;
  const hours = buildHourLabels(WEEK_TIMELINE_START_HOUR, WEEK_TIMELINE_END_HOUR - 1);
  const hourHeight = gridHeight > 0 ? gridHeight / WEEK_VIEWPORT_HOUR_COUNT : 0;
  const timelineHeight = hourHeight * hours.length;

  const nowMinutes = getCurrentTimeMinutes();
  const currentTop = hourHeight > 0 ? minutesToTop(nowMinutes, timelineAnchorMinutes, hourHeight) : 0;
  const currentLabel = formatMinutesLabel(nowMinutes);

  useEffect(() => {
    if (hourHeight <= 0 || hasScrolledToFocus) return;

    const frame = requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y: WEEK_FOCUS_START_HOUR * hourHeight, animated: false });
      setHasScrolledToFocus(true);
    });

    return () => cancelAnimationFrame(frame);
  }, [hasScrolledToFocus, hourHeight]);

  useEffect(() => {
    setHasScrolledToFocus(false);
  }, [selectedDateKey]);

  const openItem = (item: CalendarItem) => router.push(getCalendarItemRoute(item) as Href);

  const allDayByDate = days.map((day) => {
    const dateKey = toDateKey(day);
    const { allDay, unscheduled } = groupDayViewItems(grouped[dateKey] ?? []);
    return { dateKey, items: [...allDay, ...unscheduled] };
  });

  const hasAllDayItems = allDayByDate.some((column) => column.items.length > 0);

  const dayColumnStyle = { flex: 1, minWidth: 0 } as const;

  const dayHeaders = (
    <View style={{ flex: 1, flexDirection: 'row' }}>
      {days.map((day) => {
        const dateKey = toDateKey(day);
        const isSelected = dateKey === selectedDateKey;
        const isToday = dateKey === todayKey;

        return (
          <Pressable
            key={dateKey}
            onPress={() => setSelectedDate(day)}
            style={{ ...dayColumnStyle, alignItems: 'center', gap: 2, paddingVertical: 2 }}
          >
            <Text
              style={{
                fontSize: 9,
                letterSpacing: 0.5,
                textTransform: 'uppercase',
                color: isSelected || isToday ? theme.colors.primary : theme.colors.textMuted,
              }}
            >
              {formatShortWeekday(day)}
            </Text>
            <View
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: isSelected ? theme.colors.primary : theme.colors.transparent,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: theme.fontWeight.semibold,
                  color: isSelected ? theme.colors.textOnPrimary : theme.colors.textPrimary,
                }}
              >
                {day.getDate()}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );

  const allDayColumns = hasAllDayItems ? (
    <View style={{ flex: 1, flexDirection: 'row' }}>
      {allDayByDate.map((column, index) => (
        <View
          key={column.dateKey}
          style={{
            ...dayColumnStyle,
            borderLeftWidth: index > 0 ? 1 : 0,
            borderLeftColor: theme.colors.border,
            paddingVertical: 2,
            paddingHorizontal: 2,
            gap: 2,
          }}
        >
          {column.items.map((item) => {
            const accent = getCalendarBlockAccent(item);
            return (
              <Pressable
                key={item.id}
                onPress={() => openItem(item)}
                onLongPress={() => openCalendarItem(item)}
                style={{
                  backgroundColor: accent.background,
                  borderLeftWidth: 2,
                  borderLeftColor: accent.accent,
                  paddingHorizontal: 3,
                  paddingVertical: 2,
                }}
              >
                <Text numberOfLines={1} style={{ fontSize: 9, color: theme.colors.textPrimary }}>
                  {item.title}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  ) : null;

  const timeGrid =
    hourHeight > 0 ? (
      <View style={{ flexDirection: 'row', gap: GRID_GAP, height: timelineHeight }}>
        <View style={{ width: TIME_LABEL_WIDTH, height: timelineHeight }}>
          {hours.map((hour, index) => (
            <Text
              key={hour}
              style={{
                position: 'absolute',
                top: index * hourHeight - 5,
                right: 2,
                fontSize: 9,
                color: theme.colors.textMuted,
              }}
            >
              {formatHourLabel(hour)}
            </Text>
          ))}
        </View>

        <View style={{ flex: 1, flexDirection: 'row', height: timelineHeight }}>
          {days.map((day, columnIndex) => {
            const dateKey = toDateKey(day);
            const { timed } = groupDayViewItems(grouped[dateKey] ?? []);
            const positionedBlocks = layoutTimedBlocks(
              timed,
              timelineAnchorMinutes,
              timelineStartMinutes,
              timelineEndMinutes,
              hourHeight,
            );
            const isToday = dateKey === todayKey;

            return (
              <View
                key={dateKey}
                style={{
                  ...dayColumnStyle,
                  height: timelineHeight,
                  position: 'relative',
                  borderLeftWidth: columnIndex > 0 ? 1 : 0,
                  borderLeftColor: theme.colors.border,
                }}
              >
                <HourGridLines hours={hours} hourHeight={hourHeight} />
                {isToday ? (
                  <CurrentTimeIndicator top={currentTop} timeLabel={currentLabel} compact />
                ) : null}
                {positionedBlocks.map((block) => (
                  <View
                    key={block.item.id}
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: block.top,
                      height: block.height,
                      overflow: 'hidden',
                    }}
                  >
                    <CalendarTimeBlock
                      item={block.item}
                      blockHeight={block.height}
                      weekCell
                      fillContainer
                      onPress={() => openItem(block.item)}
                      onLongPress={() => openCalendarItem(block.item)}
                    />
                  </View>
                ))}
              </View>
            );
          })}
        </View>
      </View>
    ) : null;

  return (
    <View style={{ flex: 1, paddingHorizontal: theme.spacing.sm }}>
      <View style={{ flexDirection: 'row', gap: GRID_GAP, paddingBottom: 4 }}>
        <View style={{ width: TIME_LABEL_WIDTH }} />
        {dayHeaders}
      </View>

      {hasAllDayItems ? (
        <View
          style={{
            flexDirection: 'row',
            gap: GRID_GAP,
            marginBottom: 4,
            borderTopWidth: 1,
            borderBottomWidth: 1,
            borderColor: theme.colors.border,
          }}
        >
          <View style={{ width: TIME_LABEL_WIDTH, justifyContent: 'center' }}>
            <Text
              style={{
                fontSize: 8,
                letterSpacing: 0.5,
                textTransform: 'uppercase',
                color: theme.colors.textMuted,
              }}
            >
              All-day
            </Text>
          </View>
          {allDayColumns}
        </View>
      ) : null}

      <View
        style={{ flex: 1 }}
        onLayout={(event) => {
          const nextHeight = event.nativeEvent.layout.height;
          if (nextHeight > 0 && nextHeight !== gridHeight) {
            setGridHeight(nextHeight);
          }
        }}
      >
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator
          nestedScrollEnabled
          style={{ flex: 1 }}
          contentContainerStyle={{ height: timelineHeight > 0 ? timelineHeight : undefined }}
        >
          {timeGrid}
        </ScrollView>
      </View>
    </View>
  );
}
