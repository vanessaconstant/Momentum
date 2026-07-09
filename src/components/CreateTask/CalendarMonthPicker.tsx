import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import {
  addMonths,
  formatMonthYear,
  isSameLocalDay,
  parseDateKey,
  startOfLocalDay,
  startOfMonth,
  toDateKey,
} from '@/lib/dateUtils';
import { useTheme } from '@/styles/createTheme';

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

interface CalendarMonthPickerProps {
  selectedDateKey: string | null;
  onSelectDate: (dateKey: string) => void;
}

export function CalendarMonthPicker({ selectedDateKey, onSelectDate }: CalendarMonthPickerProps) {
  const theme = useTheme();
  const today = startOfLocalDay();
  const initialMonth = selectedDateKey ? parseDateKey(selectedDateKey) : today;
  const [visibleMonth, setVisibleMonth] = useState(startOfMonth(initialMonth));

  const cells = useMemo(() => {
    const monthStart = startOfMonth(visibleMonth);
    const monthEnd = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0);
    const leadingBlanks = monthStart.getDay();
    const daysInMonth = monthEnd.getDate();

    const items: { key: string; date: Date | null }[] = [];
    for (let i = 0; i < leadingBlanks; i += 1) {
      items.push({ key: `blank-${i}`, date: null });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), day);
      items.push({ key: toDateKey(date), date: startOfLocalDay(date) });
    }
    return items;
  }, [visibleMonth]);

  return (
    <View style={{ gap: theme.spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable
          hitSlop={8}
          onPress={() => setVisibleMonth((current) => addMonths(current, -1))}
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons color={theme.colors.textPrimary} name="chevron-back" size={18} />
        </Pressable>

        <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
          {formatMonthYear(visibleMonth)}
        </Text>

        <Pressable
          hitSlop={8}
          onPress={() => setVisibleMonth((current) => addMonths(current, 1))}
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons color={theme.colors.textPrimary} name="chevron-forward" size={18} />
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row' }}>
        {WEEKDAY_LABELS.map((label, index) => (
          <View key={`${label}-${index}`} style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ ...theme.typography.caption, textTransform: 'none', color: theme.colors.textMuted }}>{label}</Text>
          </View>
        ))}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cells.map((cell) => {
          if (!cell.date) {
            return <View key={cell.key} style={{ width: `${100 / 7}%`, aspectRatio: 1 }} />;
          }

          const dateKey = toDateKey(cell.date);
          const selected = selectedDateKey === dateKey;
          const isToday = isSameLocalDay(cell.date, today);

          return (
            <Pressable
              key={cell.key}
              onPress={() => onSelectDate(dateKey)}
              style={{
                width: `${100 / 7}%`,
                aspectRatio: 1,
                alignItems: 'center',
                justifyContent: 'center',
                padding: 2,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: selected ? theme.colors.primary : theme.colors.transparent,
                  borderWidth: isToday && !selected ? 1 : 0,
                  borderColor: theme.colors.primary,
                }}
              >
                <Text
                  style={{
                    ...theme.typography.bodySmall,
                    fontWeight: selected || isToday ? theme.fontWeight.semibold : theme.fontWeight.regular,
                    color: selected ? theme.colors.textOnPrimary : theme.colors.textPrimary,
                  }}
                >
                  {cell.date.getDate()}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
