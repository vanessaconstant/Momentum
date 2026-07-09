import { Modal, Pressable, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { useTheme } from '@/styles/createTheme';
import { useCalendarStore } from '@/stores/calendarStore';
import { CALENDAR_FILTER_OPTIONS, DEFAULT_CALENDAR_FILTERS } from '@/types/calendar';

interface CalendarFilterModalProps {
  visible: boolean;
  onClose: () => void;
}

export function CalendarFilterModal({ visible, onClose }: CalendarFilterModalProps) {
  const theme = useTheme();
  const filters = useCalendarStore((state) => state.filters);
  const toggleFilter = useCalendarStore((state) => state.toggleFilter);
  const setFilters = useCalendarStore((state) => state.setFilters);

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <Pressable
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' }}
        onPress={onClose}
      >
        <Pressable
          style={{
            backgroundColor: theme.colors.background,
            borderTopLeftRadius: theme.radii.xl,
            borderTopRightRadius: theme.radii.xl,
            padding: theme.spacing.lg,
            gap: theme.spacing.lg,
            paddingBottom: theme.spacing['2xl'],
          }}
          onPress={(event) => event.stopPropagation()}
        >
          <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>Filters</Text>
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
            Choose what appears across Day, Week, and Month views.
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            {CALENDAR_FILTER_OPTIONS.map((option) => {
              const active = filters[option.key];
              return (
                <Pressable
                  key={option.key}
                  onPress={() => toggleFilter(option.key)}
                  style={{
                    paddingHorizontal: theme.spacing.md,
                    paddingVertical: theme.spacing.sm,
                    borderRadius: theme.radii.full,
                    backgroundColor: active ? theme.colors.primary : theme.colors.surface,
                    borderWidth: 1,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  }}
                >
                  <Text
                    style={{
                      ...theme.typography.bodySmall,
                      color: active ? theme.colors.textOnPrimary : theme.colors.textPrimary,
                    }}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Button label="Reset filters" variant="outline" onPress={() => setFilters(DEFAULT_CALENDAR_FILTERS)} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
