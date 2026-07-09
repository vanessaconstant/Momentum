import { Modal, Pressable, Text, View } from 'react-native';

import { FOCUS_BREAK_OPTIONS, formatBreakLabel } from '@/lib/focusTimer';
import { useTheme } from '@/styles/createTheme';

interface BreakDurationSheetProps {
  visible: boolean;
  selectedMinutes: number;
  onClose: () => void;
  onSelect: (minutes: number) => void;
}

export function BreakDurationSheet({ visible, selectedMinutes, onClose, onSelect }: BreakDurationSheetProps) {
  const theme = useTheme();

  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: theme.colors.overlay, justifyContent: 'flex-end' }} onPress={onClose}>
        <Pressable
          onPress={(event) => event.stopPropagation()}
          style={{
            backgroundColor: theme.colors.background,
            borderTopLeftRadius: theme.radii['2xl'],
            borderTopRightRadius: theme.radii['2xl'],
            padding: theme.spacing.lg,
            gap: theme.spacing.md,
            borderTopWidth: 1,
            borderColor: theme.colors.border,
          }}
        >
          <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>After session</Text>
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
            Choose how long your break should be when focus ends.
          </Text>

          <View style={{ gap: theme.spacing.sm }}>
            {FOCUS_BREAK_OPTIONS.map((option) => {
              const selected = selectedMinutes === option;

              return (
                <Pressable
                  key={option}
                  onPress={() => {
                    onSelect(option);
                    onClose();
                  }}
                  style={{
                    padding: theme.spacing.md,
                    borderRadius: theme.radii.lg,
                    backgroundColor: selected ? theme.colors.primaryMuted : theme.colors.surface,
                    borderWidth: 1,
                    borderColor: selected ? theme.colors.primary : theme.colors.border,
                  }}
                >
                  <Text
                    style={{
                      ...theme.typography.body,
                      fontWeight: selected ? theme.fontWeight.semibold : theme.fontWeight.regular,
                      color: selected ? theme.colors.primary : theme.colors.textPrimary,
                    }}
                  >
                    {option === 0 ? 'No break' : formatBreakLabel(option)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
