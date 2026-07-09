import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, Text } from 'react-native';

import { useTheme } from '@/styles/createTheme';
import type { Task } from '@/types/entities';
import { TASK_STATUS_LABELS } from '@/lib/taskDetailPresentation';

const STATUS_OPTIONS: Task['status'][] = [
  'scheduled',
  'in_progress',
  'inbox',
  'later',
  'backlog',
  'completed',
];

interface StatusPickerSheetProps {
  visible: boolean;
  value: Task['status'];
  onChange: (status: Task['status']) => void;
  onClose: () => void;
}

export function StatusPickerSheet({ visible, value, onChange, onClose }: StatusPickerSheetProps) {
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
          <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>Status</Text>
          {STATUS_OPTIONS.map((status) => {
            const selected = value === status;
            return (
              <Pressable
                key={status}
                onPress={() => {
                  onChange(status);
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
                  {TASK_STATUS_LABELS[status]}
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
