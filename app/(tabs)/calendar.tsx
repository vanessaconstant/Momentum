import { useMemo, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CalendarHeader, CalendarViewSwitcher, DayWeekStrip } from '@/components/Calendar/CalendarHeader';
import { contentFilterFromFilters } from '@/components/Calendar/CalendarFilterChips';
import { CalendarFilterModal } from '@/components/Calendar/CalendarFilterModal';
import { CalendarMonthView } from '@/components/Calendar/CalendarMonthView';
import { CalendarMoreSheet } from '@/components/Calendar/CalendarMoreSheet';
import { CalendarSearchSheet } from '@/components/Calendar/CalendarSearchSheet';
import { DayTimeGrid } from '@/components/Calendar/DayTimeGrid';
import { WeekPlannerView } from '@/components/Calendar/WeekPlannerView';
import { useCalendarItems } from '@/hooks/queries/useCalendar';
import { groupItemsByDateKey } from '@/lib/calendarView';
import { useCalendarStore } from '@/stores/calendarStore';
import { DEFAULT_CALENDAR_FILTERS } from '@/types/calendar';
import { useTheme } from '@/styles/createTheme';

function filterItemsByQuery<T extends { title: string; subtitle?: string }>(items: T[], query: string): T[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return items;
  return items.filter(
    (item) =>
      item.title.toLowerCase().includes(trimmed) ||
      item.subtitle?.toLowerCase().includes(trimmed),
  );
}

function filtersDifferFromDefault(filters: typeof DEFAULT_CALENDAR_FILTERS): boolean {
  return (Object.keys(DEFAULT_CALENDAR_FILTERS) as (keyof typeof DEFAULT_CALENDAR_FILTERS)[]).some(
    (key) => filters[key] !== DEFAULT_CALENDAR_FILTERS[key],
  );
}

export default function CalendarScreen() {
  const theme = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const view = useCalendarStore((state) => state.view);
  const selectedDateKey = useCalendarStore((state) => state.selectedDateKey);
  const filters = useCalendarStore((state) => state.filters);
  const { data: items = [], isLoading, refetch, isRefetching } = useCalendarItems();

  const filteredItems = useMemo(
    () => filterItemsByQuery(items, searchQuery),
    [items, searchQuery],
  );
  const dayItems = groupItemsByDateKey(filteredItems)[selectedDateKey] ?? [];
  const showFilterDot = filtersDifferFromDefault(filters) || contentFilterFromFilters(filters) !== 'all';
  const showMoreDot = view !== 'day';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top']}>
      <View style={{ gap: theme.spacing.md, paddingBottom: theme.spacing.sm }}>
        <CalendarHeader
          onSearchPress={() => setSearchOpen(true)}
          onFilterPress={() => setFiltersOpen(true)}
          onMorePress={() => setMoreOpen(true)}
          showFilterDot={showFilterDot}
          showMoreDot={showMoreDot}
        />
        {view === 'day' ? <DayWeekStrip items={filteredItems} /> : null}
        <View style={{ paddingHorizontal: theme.spacing.lg }}>
          <CalendarViewSwitcher onSyncPress={() => void refetch()} isSyncing={isRefetching} />
        </View>
      </View>

      <View style={{ flex: 1 }}>
        {isLoading ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator color={theme.colors.primary} />
          </View>
        ) : view === 'day' ? (
          <DayTimeGrid items={dayItems} dateKey={selectedDateKey} />
        ) : view === 'week' ? (
          <WeekPlannerView items={filteredItems} />
        ) : (
          <CalendarMonthView items={filteredItems} />
        )}
      </View>

      <CalendarSearchSheet
        visible={searchOpen}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        onClose={() => setSearchOpen(false)}
      />
      <CalendarFilterModal visible={filtersOpen} onClose={() => setFiltersOpen(false)} />
      <CalendarMoreSheet visible={moreOpen} onClose={() => setMoreOpen(false)} />
    </SafeAreaView>
  );
}
