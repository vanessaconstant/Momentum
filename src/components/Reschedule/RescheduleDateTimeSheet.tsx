import { useState } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { usePickDateTime } from '@/hooks/queries/useReschedule';
import { addDays, startOfLocalDay, toDateKey } from '@/lib/dateUtils';
import { useTheme } from '@/styles/createTheme';
import type { RescheduleTarget } from '@/types/reschedule';

const TIME_OPTIONS = [
  { label: 'No specific time', value: null },
  { label: '9:00 AM', value: '09:00:00' },
  { label: '12:00 PM', value: '12:00:00' },
  { label: '3:00 PM', value: '15:00:00' },
  { label: '6:00 PM', value: '18:00:00' },
] as const;

interface RescheduleDateTimeSheetProps {
  target: RescheduleTarget;
  visible: boolean;
  onClose: () => void;
}

export function RescheduleDateTimeSheet({ target, visible, onClose }: RescheduleDateTimeSheetProps) {
  const theme = useTheme();
  const pickDateTime = usePickDateTime();
  const [dateKey, setDateKey] = useState(target.dateKey);
  const [scheduledTime, setScheduledTime] = useState<string | null>(target.scheduledTime);

  const quickDates = [
    { label: 'Today', value: toDateKey(startOfLocalDay()) },
    { label: 'Tomorrow', value: toDateKey(addDays(startOfLocalDay(), 1)) },
    { label: 'Next week', value: toDateKey(addDays(startOfLocalDay(), 7)) },
  ];

  const handleSave = async () => {
    await pickDateTime.mutateAsync({
      target,
      input: {
        dateKey,
        scheduledTime,
        allDay: !scheduledTime,
      },
    });
    onClose();
  };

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
            gap: theme.spacing.lg,
            borderTopWidth: 1,
            borderColor: theme.colors.border,
          }}
        >
          <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>Pick Date & Time</Text>

          <View style={{ gap: theme.spacing.sm }}>
            <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>DATE (YYYY-MM-DD)</Text>
            <TextInput
              value={dateKey}
              onChangeText={setDateKey}
              placeholder="2026-07-15"
              placeholderTextColor={theme.colors.textMuted}
              style={{
                padding: theme.spacing.md,
                borderRadius: theme.radii.lg,
                backgroundColor: theme.colors.surface,
                borderWidth: 1,
                borderColor: theme.colors.border,
                color: theme.colors.textPrimary,
              }}
            />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
              {quickDates.map((option) => (
                <Pressable
                  key={option.label}
                  onPress={() => setDateKey(option.value)}
                  style={{
                    paddingHorizontal: theme.spacing.md,
                    paddingVertical: theme.spacing.sm,
                    borderRadius: theme.radii.full,
                    backgroundColor: dateKey === option.value ? theme.colors.primaryMuted : theme.colors.surface,
                    borderWidth: 1,
                    borderColor: dateKey === option.value ? theme.colors.primary : theme.colors.border,
                  }}
                >
                  <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textPrimary }}>{option.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={{ gap: theme.spacing.sm }}>
            <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>TIME</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
              {TIME_OPTIONS.map((option) => (
                <Pressable
                  key={option.label}
                  onPress={() => setScheduledTime(option.value)}
                  style={{
                    paddingHorizontal: theme.spacing.md,
                    paddingVertical: theme.spacing.sm,
                    borderRadius: theme.radii.full,
                    backgroundColor:
                      scheduledTime === option.value ? theme.colors.primaryMuted : theme.colors.surface,
                    borderWidth: 1,
                    borderColor: scheduledTime === option.value ? theme.colors.primary : theme.colors.border,
                  }}
                >
                  <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textPrimary }}>{option.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Button label="Save Changes" loading={pickDateTime.isPending} onPress={() => void handleSave()} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
