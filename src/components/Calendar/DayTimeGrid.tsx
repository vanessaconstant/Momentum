import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { CalendarEmptyState } from '@/components/Calendar/CalendarEmptyState';
import { CalendarTimeBlock } from '@/components/Calendar/CalendarTimeBlock';
import { CurrentTimeIndicator, HourGridLines } from '@/components/Calendar/CurrentTimeIndicator';
import { useOpenReschedule } from '@/hooks/useOpenReschedule';
import {
  buildHourLabels,
  CALENDAR_HOUR_HEIGHT,
  DAY_VIEW_END_HOUR,
  DAY_VIEW_START_HOUR,
  formatHourLabel,
  getCurrentTimeMinutes,
  layoutTimedBlocks,
  minutesToTop,
  WEEK_FOCUS_START_HOUR,
} from '@/lib/calendarLayout';
import { getCalendarItemRoute } from '@/lib/calendarNavigation';
import { groupDayViewItems } from '@/lib/calendarView';
import { formatMinutesLabel } from '@/stores/dayScheduleStore';
import { useTheme } from '@/styles/createTheme';
import type { CalendarItem } from '@/types/calendar';
import { toDateKey } from '@/lib/dateUtils';

interface DayTimeGridProps {
  items: CalendarItem[];
  dateKey: string;
}

export function DayTimeGrid({ items, dateKey }: DayTimeGridProps) {
  const theme = useTheme();
  const router = useRouter();
  const { openCalendarItem } = useOpenReschedule();
  const scrollRef = useRef<ScrollView>(null);
  const [hasScrolledToFocus, setHasScrolledToFocus] = useState(false);

  const timelineAnchorMinutes = DAY_VIEW_START_HOUR * 60;
  const timelineStartMinutes = timelineAnchorMinutes;
  const timelineEndMinutes = (DAY_VIEW_END_HOUR + 1) * 60;
  const hours = buildHourLabels(DAY_VIEW_START_HOUR, DAY_VIEW_END_HOUR);
  const timelineHeight = hours.length * CALENDAR_HOUR_HEIGHT;

  const { allDay, timed, unscheduled } = groupDayViewItems(items);
  const anytimeItems = [...allDay, ...unscheduled];
  const positionedBlocks = useMemo(
    () => layoutTimedBlocks(timed, timelineAnchorMinutes, timelineStartMinutes, timelineEndMinutes),
    [timed, timelineAnchorMinutes, timelineEndMinutes, timelineStartMinutes],
  );

  const isToday = dateKey === toDateKey(new Date());
  const nowMinutes = getCurrentTimeMinutes();
  const currentTop = isToday ? minutesToTop(nowMinutes, timelineAnchorMinutes) : -1;
  const currentLabel = formatMinutesLabel(nowMinutes);

  useEffect(() => {
    if (hasScrolledToFocus) return;

    const frame = requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({
        y: WEEK_FOCUS_START_HOUR * CALENDAR_HOUR_HEIGHT,
        animated: false,
      });
      setHasScrolledToFocus(true);
    });

    return () => cancelAnimationFrame(frame);
  }, [hasScrolledToFocus]);

  useEffect(() => {
    setHasScrolledToFocus(false);
  }, [dateKey]);

  const openItem = (item: CalendarItem) => router.push(getCalendarItemRoute(item) as Href);

  if (items.length === 0) {
    return (
      <CalendarEmptyState
        title="Nothing scheduled."
        subtitle="Add a task, event, or focus session."
      />
    );
  }

  return (
    <View style={{ flex: 1, gap: theme.spacing.md }}>
      {anytimeItems.length > 0 ? (
        <View style={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.sm }}>
          <Text style={{ ...theme.typography.caption, textTransform: 'uppercase', color: theme.colors.textMuted }}>
            All day
          </Text>
          {anytimeItems.map((item) => (
            <CalendarTimeBlock
              key={item.id}
              item={item}
              compact
              onPress={() => openItem(item)}
              onLongPress={() => openCalendarItem(item)}
            />
          ))}
        </View>
      ) : null}

      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: theme.spacing.xl }}
        showsVerticalScrollIndicator
      >
        <View style={{ flexDirection: 'row', paddingLeft: theme.spacing.md, gap: theme.spacing.md }}>
          <View style={{ width: 52, height: timelineHeight }}>
            {hours.map((hour, index) => (
              <Text
                key={hour}
                style={{
                  position: 'absolute',
                  top: index * CALENDAR_HOUR_HEIGHT - 6,
                  right: theme.spacing.xs,
                  ...theme.typography.caption,
                  fontSize: 10,
                  textTransform: 'none',
                  color: theme.colors.textMuted,
                }}
              >
                {formatHourLabel(hour)}
              </Text>
            ))}
          </View>

          <View style={{ flex: 1, height: timelineHeight, position: 'relative' }}>
            <HourGridLines hours={hours} />
            {isToday ? <CurrentTimeIndicator top={currentTop} timeLabel={currentLabel} /> : null}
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
                  compact={block.height < 54}
                  fillContainer
                  onPress={() => openItem(block.item)}
                  onLongPress={() => openCalendarItem(block.item)}
                />
              </View>
            ))}
            {timed.length === 0 ? (
              <Pressable
                onPress={() => router.push('/task/new')}
                style={{
                  position: 'absolute',
                  top: CALENDAR_HOUR_HEIGHT,
                  left: 0,
                  right: 0,
                  padding: theme.spacing.lg,
                  borderRadius: theme.radii.xl,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  borderStyle: 'dashed',
                  alignItems: 'center',
                }}
              >
                <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
                  Tap to add something to your day
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
