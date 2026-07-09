import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text } from 'react-native';

import { useTheme } from '@/styles/createTheme';
import { useCalendarStore } from '@/stores/calendarStore';
import type { CalendarFilters } from '@/types/calendar';

export type CalendarContentFilter = 'all' | 'tasks' | 'events' | 'routines';

const CHIP_OPTIONS: { id: CalendarContentFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'events', label: 'Events' },
  { id: 'routines', label: 'Routines' },
];

export function filtersForContentFilter(filter: CalendarContentFilter): CalendarFilters {
  const base = { habits: false, goalsProjects: filter === 'all' };
  if (filter === 'all') {
    return { ...base, tasks: true, events: true, routines: true, goalsProjects: true };
  }
  if (filter === 'tasks') {
    return { ...base, tasks: true, events: false, routines: false, goalsProjects: false };
  }
  if (filter === 'events') {
    return { ...base, tasks: false, events: true, routines: false, goalsProjects: false };
  }
  return { ...base, tasks: false, events: false, routines: true, goalsProjects: false };
}

export function contentFilterFromFilters(filters: CalendarFilters): CalendarContentFilter {
  if (filters.tasks && filters.events && filters.routines) return 'all';
  if (filters.tasks && !filters.events && !filters.routines) return 'tasks';
  if (filters.events && !filters.tasks && !filters.routines) return 'events';
  if (filters.routines && !filters.tasks && !filters.events) return 'routines';
  return 'all';
}

interface CalendarFilterChipsProps {
  onOpenAdvanced?: () => void;
}

export function CalendarFilterChips({ onOpenAdvanced }: CalendarFilterChipsProps) {
  const theme = useTheme();
  const filters = useCalendarStore((state) => state.filters);
  const setFilters = useCalendarStore((state) => state.setFilters);
  const active = contentFilterFromFilters(filters);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: theme.spacing.lg,
        gap: theme.spacing.sm,
        alignItems: 'center',
      }}
    >
      {CHIP_OPTIONS.map((chip) => {
        const selected = active === chip.id;
        return (
          <Pressable
            key={chip.id}
            onPress={() => setFilters(filtersForContentFilter(chip.id))}
            style={{
              paddingHorizontal: theme.spacing.md,
              paddingVertical: theme.spacing.sm,
              borderRadius: theme.radii.full,
              backgroundColor: selected ? theme.colors.primary : theme.colors.surface,
              borderWidth: 1,
              borderColor: selected ? theme.colors.primary : theme.colors.border,
            }}
          >
            <Text
              style={{
                ...theme.typography.bodySmall,
                fontWeight: theme.fontWeight.semibold,
                color: selected ? theme.colors.textOnPrimary : theme.colors.textSecondary,
              }}
            >
              {chip.label}
            </Text>
          </Pressable>
        );
      })}
      {onOpenAdvanced ? (
        <Pressable
          onPress={onOpenAdvanced}
          hitSlop={8}
          style={{
            width: 36,
            height: 36,
            borderRadius: theme.radii.full,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons color={theme.colors.textMuted} name="options-outline" size={16} />
        </Pressable>
      ) : null}
    </ScrollView>
  );
}
