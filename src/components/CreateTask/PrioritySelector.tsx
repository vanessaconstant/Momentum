import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, Text, View } from 'react-native';

import { PRIORITY_OPTIONS } from '@/lib/createTaskOptions';
import { useTheme } from '@/styles/createTheme';
import type { CreateTaskPriority } from '@/types/createTask';

interface PrioritySelectorProps {
  visible: boolean;
  value: CreateTaskPriority;
  onChange: (value: CreateTaskPriority) => void;
  onClose: () => void;
}

export function PrioritySelector({ visible, value, onChange, onClose }: PrioritySelectorProps) {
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
          <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>Priority</Text>
          {PRIORITY_OPTIONS.map((option) => {
            const selected = value === option.value;
            return (
              <Pressable
                key={option.value}
                onPress={() => {
                  onChange(option.value);
                  onClose();
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.spacing.md,
                  paddingVertical: theme.spacing.md,
                  paddingHorizontal: theme.spacing.sm,
                  borderRadius: theme.radii.lg,
                  backgroundColor: selected ? theme.colors.primaryMuted : theme.colors.transparent,
                }}
              >
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: option.color }} />
                <Text style={{ flex: 1, ...theme.typography.body, color: theme.colors.textPrimary }}>{option.label}</Text>
                {selected ? <Ionicons color={theme.colors.primary} name="checkmark" size={18} /> : null}
              </Pressable>
            );
          })}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function getPriorityLabel(priority: CreateTaskPriority): string {
  return PRIORITY_OPTIONS.find((option) => option.value === priority)?.label ?? 'Medium';
}

export function getPriorityColor(priority: CreateTaskPriority): string {
  return PRIORITY_OPTIONS.find((option) => option.value === priority)?.color ?? '#FB923C';
}
