import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, Text } from 'react-native';

import { useTheme } from '@/styles/createTheme';
import { useCalendarStore } from '@/stores/calendarStore';
import type { CalendarViewMode } from '@/types/calendar';

interface CalendarMoreSheetProps {
  visible: boolean;
  onClose: () => void;
}

const VIEW_OPTIONS: { id: CalendarViewMode; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'day', label: 'Day view', icon: 'sunny-outline' },
  { id: 'week', label: 'Week view', icon: 'calendar-outline' },
  { id: 'month', label: 'Month view', icon: 'grid-outline' },
];

export function CalendarMoreSheet({ visible, onClose }: CalendarMoreSheetProps) {
  const theme = useTheme();
  const view = useCalendarStore((state) => state.view);
  const setView = useCalendarStore((state) => state.setView);
  const goToToday = useCalendarStore((state) => state.goToToday);

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <Pressable
        style={{ flex: 1, backgroundColor: theme.colors.overlay, justifyContent: 'flex-end' }}
        onPress={onClose}
      >
        <Pressable
          style={{
            backgroundColor: theme.colors.background,
            borderTopLeftRadius: theme.radii.xl,
            borderTopRightRadius: theme.radii.xl,
            padding: theme.spacing.lg,
            gap: theme.spacing.md,
            paddingBottom: theme.spacing['2xl'],
          }}
          onPress={(event) => event.stopPropagation()}
        >
          <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>Calendar options</Text>

          <Pressable
            onPress={() => {
              goToToday();
              onClose();
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: theme.spacing.md,
              paddingVertical: theme.spacing.md,
            }}
          >
            <Ionicons color={theme.colors.primary} name="today-outline" size={20} />
            <Text style={{ ...theme.typography.body, color: theme.colors.textPrimary }}>Jump to today</Text>
          </Pressable>

          {VIEW_OPTIONS.map((option) => {
            const active = view === option.id;
            return (
              <Pressable
                key={option.id}
                onPress={() => {
                  setView(option.id);
                  onClose();
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.spacing.md,
                  paddingVertical: theme.spacing.md,
                }}
              >
                <Ionicons
                  color={active ? theme.colors.primary : theme.colors.textMuted}
                  name={option.icon}
                  size={20}
                />
                <Text
                  style={{
                    ...theme.typography.body,
                    color: active ? theme.colors.primary : theme.colors.textPrimary,
                    fontWeight: active ? theme.fontWeight.semibold : theme.fontWeight.regular,
                  }}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
