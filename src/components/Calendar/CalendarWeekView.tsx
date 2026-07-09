import { Pressable, Text, View } from 'react-native';

import { CalendarItemCard } from '@/components/Calendar/CalendarItemCard';
import { useOpenReschedule } from '@/hooks/useOpenReschedule';
import { getCalendarItemRoute } from '@/lib/calendarNavigation';
import { groupItemsByDateKey, sortCalendarItems } from '@/lib/calendarView';
import { addDays, formatShortWeekday, parseDateKey, startOfWeek, toDateKey } from '@/lib/dateUtils';
import { useTheme } from '@/styles/createTheme';
import { useCalendarStore } from '@/stores/calendarStore';
import type { CalendarItem } from '@/types/calendar';
import { useRouter, type Href } from 'expo-router';

interface CalendarWeekViewProps {
  items: CalendarItem[];
}

const PREVIEW_LIMIT = 2;

export function CalendarWeekView({ items }: CalendarWeekViewProps) {
  const theme = useTheme();
  const router = useRouter();
  const { openCalendarItem } = useOpenReschedule();
  const selectedDateKey = useCalendarStore((state) => state.selectedDateKey);
  const setSelectedDate = useCalendarStore((state) => state.setSelectedDate);
  const setView = useCalendarStore((state) => state.setView);
  const selected = parseDateKey(selectedDateKey);
  const weekStart = startOfWeek(selected);
  const grouped = groupItemsByDateKey(items);

  const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));

  return (
    <View style={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.md }}>
      {days.map((day) => {
        const dateKey = toDateKey(day);
        const dayItems = sortCalendarItems(grouped[dateKey] ?? []);
        const preview = dayItems.slice(0, PREVIEW_LIMIT);
        const overflow = dayItems.length - preview.length;
        const isSelected = dateKey === selectedDateKey;
        const isToday = dateKey === toDateKey(new Date());

        return (
          <Pressable
            key={dateKey}
            onPress={() => {
              setSelectedDate(day);
              setView('day');
            }}
            style={{
              padding: theme.spacing.md,
              borderRadius: theme.radii.lg,
              backgroundColor: isSelected ? theme.colors.primaryMuted : theme.colors.surface,
              borderWidth: 1,
              borderColor: isSelected ? theme.colors.primary : theme.colors.border,
              gap: theme.spacing.sm,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: theme.spacing.sm }}>
                <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
                  {formatShortWeekday(day)} {day.getDate()}
                </Text>
                {isToday ? (
                  <Text style={{ ...theme.typography.caption, color: theme.colors.primary }}>Today</Text>
                ) : null}
              </View>
              <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
                {dayItems.length} item{dayItems.length === 1 ? '' : 's'}
              </Text>
            </View>
            {dayItems.length === 0 ? (
              <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>No items planned</Text>
            ) : (
              <View style={{ gap: theme.spacing.sm }}>
                {preview.map((item) => (
                  <CalendarItemCard
                    key={item.id}
                    item={item}
                    compact
                    onPress={() => router.push(getCalendarItemRoute(item) as Href)}
                    onReschedule={() => openCalendarItem(item)}
                  />
                ))}
                {overflow > 0 ? (
                  <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
                    +{overflow} more
                  </Text>
                ) : null}
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
