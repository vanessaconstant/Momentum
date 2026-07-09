import { Pressable, ScrollView, Text, View } from 'react-native';

import { CalendarEmptyState } from '@/components/Calendar/CalendarEmptyState';
import { SelectedDayAgenda } from '@/components/Calendar/SelectedDayAgenda';
import {
  buildMonthGrid,
  groupItemsByDateKey,
} from '@/lib/calendarView';
import { getMarkerColorsForDay } from '@/lib/calendarLayout';
import { formatMonthYear, isSameLocalDay, parseDateKey } from '@/lib/dateUtils';
import { useTheme } from '@/styles/createTheme';
import { useCalendarStore } from '@/stores/calendarStore';
import type { CalendarItem } from '@/types/calendar';

interface CalendarMonthViewProps {
  items: CalendarItem[];
}

export function CalendarMonthView({ items }: CalendarMonthViewProps) {
  const theme = useTheme();
  const selectedDateKey = useCalendarStore((state) => state.selectedDateKey);
  const setSelectedDate = useCalendarStore((state) => state.setSelectedDate);
  const selected = parseDateKey(selectedDateKey);
  const today = new Date();
  const grid = buildMonthGrid(selected);
  const grouped = groupItemsByDateKey(items);
  const selectedItems = grouped[selectedDateKey] ?? [];

  if (items.length === 0) {
    return (
      <CalendarEmptyState
        title="No scheduled items this month."
        subtitle="Schedule tasks and events to see them on your calendar."
      />
    );
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: theme.spacing.lg, paddingBottom: 120 }}>
      <Text
        style={{
          paddingHorizontal: theme.spacing.lg,
          ...theme.typography.h3,
          color: theme.colors.textPrimary,
        }}
      >
        {formatMonthYear(selected)}
      </Text>

      <View style={{ paddingHorizontal: theme.spacing.lg }}>
        <View style={{ flexDirection: 'row', marginBottom: theme.spacing.sm }}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((label, index) => (
            <Text
              key={`${label}-${index}`}
              style={{
                flex: 1,
                textAlign: 'center',
                ...theme.typography.caption,
                fontSize: 10,
                textTransform: 'none',
                color: theme.colors.textMuted,
              }}
            >
              {label}
            </Text>
          ))}
        </View>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            borderRadius: theme.radii.xl,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
            paddingVertical: theme.spacing.sm,
          }}
        >
          {grid.map((cell, index) => {
            if (!cell.date || !cell.dateKey) {
              return <View key={`empty-${index}`} style={{ width: '14.28%', aspectRatio: 1 }} />;
            }

            const dayItems = grouped[cell.dateKey] ?? [];
            const markerColors = getMarkerColorsForDay(dayItems);
            const isSelected = cell.dateKey === selectedDateKey;
            const isToday = isSameLocalDay(cell.date, today);

            return (
              <Pressable
                key={cell.dateKey}
                onPress={() => setSelectedDate(cell.date!)}
                style={{ width: '14.28%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center' }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isSelected
                      ? theme.colors.primary
                      : isToday
                        ? theme.colors.primaryMuted
                        : theme.colors.transparent,
                    borderWidth: isToday && !isSelected ? 1 : 0,
                    borderColor: theme.colors.primary,
                  }}
                >
                  <Text
                    style={{
                      ...theme.typography.bodySmall,
                      fontWeight: theme.fontWeight.semibold,
                      color: isSelected ? theme.colors.textOnPrimary : theme.colors.textPrimary,
                    }}
                  >
                    {cell.date.getDate()}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 2, marginTop: 4, minHeight: 6 }}>
                  {markerColors.map((color) => (
                    <View
                      key={color}
                      style={{
                        width: 5,
                        height: 5,
                        borderRadius: 2.5,
                        backgroundColor: color,
                      }}
                    />
                  ))}
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <SelectedDayAgenda items={selectedItems} selectedDate={selected} />
    </ScrollView>
  );
}
