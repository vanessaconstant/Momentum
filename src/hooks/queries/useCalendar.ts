import { useQuery, type UseQueryOptions } from '@tanstack/react-query';

import { queryKeys } from '@/lib/queryKeys';
import {
  addDays,
  endOfMonth,
  endOfWeek,
  parseDateKey,
  startOfMonth,
  startOfWeek,
} from '@/lib/dateUtils';
import { applyCalendarFilters } from '@/lib/calendarView';
import { ServiceError } from '@/lib/serviceUtils';
import { getCalendarItemsForRange } from '@/services/calendar.service';
import { useCalendarStore } from '@/stores/calendarStore';
import type { CalendarItem } from '@/types/calendar';

function getRangeForView(view: 'day' | 'week' | 'month', selectedDateKey: string) {
  const selected = parseDateKey(selectedDateKey);
  if (view === 'day') {
    return { start: selected, end: selected };
  }
  if (view === 'week') {
    return { start: startOfWeek(selected), end: endOfWeek(selected) };
  }
  const monthStart = startOfMonth(selected);
  const monthEnd = endOfMonth(selected);
  return { start: addDays(startOfWeek(monthStart), 0), end: endOfWeek(monthEnd) };
}

export function useCalendarItems(
  queryOptions?: Omit<UseQueryOptions<CalendarItem[], ServiceError>, 'queryKey' | 'queryFn'>,
) {
  const view = useCalendarStore((state) => state.view);
  const selectedDateKey = useCalendarStore((state) => state.selectedDateKey);
  const filters = useCalendarStore((state) => state.filters);
  const range = getRangeForView(view, selectedDateKey);

  return useQuery({
    queryKey: queryKeys.calendar.items({
      view,
      selectedDateKey,
      start: range.start.toISOString(),
      end: range.end.toISOString(),
      filters,
    }),
    queryFn: async () => {
      const items = await getCalendarItemsForRange(range.start, range.end);
      return applyCalendarFilters(items, filters);
    },
    ...queryOptions,
  });
}
