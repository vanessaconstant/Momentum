import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, Text } from 'react-native';

import { REPEAT_LABELS } from '@/lib/taskDetailPresentation';
import { useTheme } from '@/styles/createTheme';
import type { RepeatOption } from '@/types/taskDetail';

const REPEAT_OPTIONS: RepeatOption[] = [
  'never',
  'daily',
  'weekdays',
  'weekly',
  'monthly',
  'yearly',
  'custom',
];

interface RepeatPickerSheetProps {
  visible: boolean;
  value: RepeatOption;
  onChange: (value: RepeatOption) => void;
  onClose: () => void;
}

export function RepeatPickerSheet({ visible, value, onChange, onClose }: RepeatPickerSheetProps) {
  const theme = useTheme();

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: theme.colors.overlay, justifyContent: 'flex-end' }} onPress={onClose}>
        <Pressable
          onPress={(event) => event.stopPropagation()}
          style={{
            backgroundColor: theme.colors.background,
            borderTopLeftRadius: theme.radii['2xl'],
            borderTopRightRadius: theme.radii['2xl'],
            padding: theme.spacing.lg,
            gap: theme.spacing.sm,
            borderTopWidth: 1,
            borderColor: theme.colors.border,
          }}
        >
          <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>Repeat</Text>
          {REPEAT_OPTIONS.map((option) => {
            const selected = value === option;
            return (
              <Pressable
                key={option}
                onPress={() => {
                  onChange(option);
                  onClose();
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: theme.spacing.md,
                  paddingHorizontal: theme.spacing.sm,
                  borderRadius: theme.radii.lg,
                  backgroundColor: selected ? theme.colors.primaryMuted : theme.colors.transparent,
                }}
              >
                <Text style={{ ...theme.typography.body, color: theme.colors.textPrimary }}>
                  {REPEAT_LABELS[option]}
                </Text>
                {selected ? <Ionicons color={theme.colors.primary} name="checkmark" size={18} /> : null}
              </Pressable>
            );
          })}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
