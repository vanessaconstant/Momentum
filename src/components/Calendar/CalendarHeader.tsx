import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { addDays, addMonths, formatShortWeekday, parseDateKey, startOfWeek, toDateKey } from '@/lib/dateUtils';
import { getMarkerColorsForDay } from '@/lib/calendarLayout';
import { groupItemsByDateKey } from '@/lib/calendarView';
import { useTheme } from '@/styles/createTheme';
import { useCalendarStore } from '@/stores/calendarStore';
import type { CalendarItem, CalendarViewMode } from '@/types/calendar';

interface CalendarHeaderProps {
  onSearchPress?: () => void;
  onFilterPress?: () => void;
  onMorePress?: () => void;
  showFilterDot?: boolean;
  showMoreDot?: boolean;
}

export function CalendarHeader({
  onSearchPress,
  onFilterPress,
  onMorePress,
  showFilterDot = false,
  showMoreDot = false,
}: CalendarHeaderProps) {
  const theme = useTheme();
  const view = useCalendarStore((state) => state.view);
  const selectedDateKey = useCalendarStore((state) => state.selectedDateKey);
  const setSelectedDate = useCalendarStore((state) => state.setSelectedDate);
  const selected = parseDateKey(selectedDateKey);
  const dateLabel = selected.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
  });

  const navigate = (direction: -1 | 1) => {
    if (view === 'day') setSelectedDate(addDays(selected, direction));
    else if (view === 'week') setSelectedDate(addDays(selected, direction * 7));
    else setSelectedDate(addMonths(selected, direction));
  };

  return (
    <View style={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <View style={{ flex: 1, gap: 4, paddingRight: theme.spacing.md }}>
          <Text style={{ ...theme.typography.h1, color: theme.colors.textPrimary }}>Calendar</Text>
          <Text style={{ ...theme.typography.body, color: theme.colors.textMuted }}>
            Your day, time blocked for what matters.
          </Text>
        </View>

        <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
          <HeaderIconButton icon="search-outline" onPress={onSearchPress} />
          <HeaderIconButton icon="funnel-outline" onPress={onFilterPress} showDot={showFilterDot} />
          <HeaderIconButton icon="ellipsis-horizontal" onPress={onMorePress} showDot={showMoreDot} />
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: theme.spacing.sm }}>
        <Pressable onPress={() => navigate(-1)} hitSlop={10} accessibilityLabel="Previous day">
          <Ionicons color={theme.colors.textMuted} name="chevron-back" size={20} />
        </Pressable>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
          <Ionicons color={theme.colors.primary} name="calendar-outline" size={16} />
          <Text
            style={{
              ...theme.typography.bodySmall,
              fontWeight: theme.fontWeight.semibold,
              color: theme.colors.primary,
            }}
          >
            {dateLabel}
          </Text>
        </View>

        <Pressable onPress={() => navigate(1)} hitSlop={10} accessibilityLabel="Next day">
          <Ionicons color={theme.colors.textMuted} name="chevron-forward" size={20} />
        </Pressable>
      </View>
    </View>
  );
}

function HeaderIconButton({
  icon,
  onPress,
  showDot = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  showDot?: boolean;
}) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={{
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: theme.colors.background,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ionicons color={theme.colors.textPrimary} name={icon} size={20} />
      {showDot ? (
        <View
          style={{
            position: 'absolute',
            top: 9,
            right: 9,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: theme.colors.primary,
          }}
        />
      ) : null}
    </Pressable>
  );
}

export function CalendarViewSwitcher({
  onSyncPress,
  isSyncing = false,
}: {
  onSyncPress?: () => void;
  isSyncing?: boolean;
}) {
  const theme = useTheme();
  const view = useCalendarStore((state) => state.view);
  const setView = useCalendarStore((state) => state.setView);
  const tabs: { id: CalendarViewMode; label: string }[] = [
    { id: 'day', label: 'Day' },
    { id: 'week', label: 'Week' },
    { id: 'month', label: 'Month' },
  ];

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.spacing.md }}>
      <View
        style={{
          flexDirection: 'row',
          backgroundColor: theme.colors.background,
          borderRadius: theme.radii.lg,
          padding: 2,
        }}
      >
        {tabs.map((tab) => {
          const active = tab.id === view;
          return (
            <Pressable
              key={tab.id}
              onPress={() => setView(tab.id)}
              style={{
                alignItems: 'center',
                paddingHorizontal: theme.spacing.md,
                paddingVertical: 6,
                borderRadius: theme.radii.md,
                backgroundColor: active ? theme.colors.primary : theme.colors.transparent,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: theme.fontWeight.semibold,
                  color: active ? theme.colors.textOnPrimary : theme.colors.textMuted,
                }}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={onSyncPress}
        disabled={isSyncing || !onSyncPress}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.xs,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: 8,
          borderRadius: theme.radii.lg,
          backgroundColor: theme.colors.background,
          opacity: isSyncing ? 0.7 : 1,
        }}
      >
        <Ionicons color={theme.colors.primary} name="sync-outline" size={16} />
        <Text
          style={{
            fontSize: 12,
            fontWeight: theme.fontWeight.semibold,
            color: theme.colors.primary,
          }}
        >
          Sync
        </Text>
      </Pressable>
    </View>
  );
}

export function DayWeekStrip({ items }: { items: CalendarItem[] }) {
  const theme = useTheme();
  const selectedDateKey = useCalendarStore((state) => state.selectedDateKey);
  const setSelectedDate = useCalendarStore((state) => state.setSelectedDate);
  const selected = parseDateKey(selectedDateKey);
  const weekStart = startOfWeek(selected);
  const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
  const grouped = groupItemsByDateKey(items);

  return (
    <View style={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.sm }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {days.map((day) => (
          <Text
            key={`label-${toDateKey(day)}`}
            style={{
              flex: 1,
              textAlign: 'center',
              ...theme.typography.caption,
              fontSize: 10,
              letterSpacing: 0.5,
              textTransform: 'uppercase',
              color: theme.colors.textMuted,
            }}
          >
            {formatShortWeekday(day)}
          </Text>
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {days.map((day) => {
          const dateKey = toDateKey(day);
          const isSelected = dateKey === selectedDateKey;
          const markerColors = getMarkerColorsForDay(grouped[dateKey] ?? []);

          return (
            <Pressable
              key={dateKey}
              onPress={() => setSelectedDate(day)}
              style={{ flex: 1, alignItems: 'center', gap: 6 }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: isSelected ? theme.colors.primary : theme.colors.transparent,
                }}
              >
                <Text
                  style={{
                    ...theme.typography.bodySmall,
                    fontWeight: theme.fontWeight.semibold,
                    color: isSelected ? theme.colors.textOnPrimary : theme.colors.textPrimary,
                  }}
                >
                  {day.getDate()}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 3, minHeight: 6, alignItems: 'center' }}>
                {markerColors.map((color) => (
                  <View
                    key={color}
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: 2.5,
                      backgroundColor: isSelected ? theme.colors.textOnPrimary : color,
                    }}
                  />
                ))}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
