import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_CALENDAR_FILTERS, type CalendarFilters, type CalendarViewMode } from '@/types/calendar';
import { startOfLocalDay, toDateKey } from '@/lib/dateUtils';

interface CalendarState {
  view: CalendarViewMode;
  selectedDateKey: string;
  filters: CalendarFilters;
  setView: (view: CalendarViewMode) => void;
  setSelectedDate: (date: Date) => void;
  goToToday: () => void;
  toggleFilter: (key: keyof CalendarFilters) => void;
  setFilters: (filters: CalendarFilters) => void;
}

export const useCalendarStore = create<CalendarState>()(
  persist(
    (set) => ({
      view: 'day',
      selectedDateKey: toDateKey(startOfLocalDay()),
      filters: DEFAULT_CALENDAR_FILTERS,
      setView: (view) => set({ view }),
      setSelectedDate: (date) => set({ selectedDateKey: toDateKey(startOfLocalDay(date)) }),
      goToToday: () => set({ selectedDateKey: toDateKey(startOfLocalDay()) }),
      toggleFilter: (key) =>
        set((state) => ({
          filters: { ...state.filters, [key]: !state.filters[key] },
        })),
      setFilters: (filters) => set({ filters }),
    }),
    {
      name: 'momentum-calendar',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        view: state.view,
        selectedDateKey: state.selectedDateKey,
        filters: state.filters,
      }),
    },
  ),
);
