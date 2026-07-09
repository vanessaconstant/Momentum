import { useState } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { useChangeDuration } from '@/hooks/queries/useReschedule';
import { useTheme } from '@/styles/createTheme';
import type { RescheduleTarget } from '@/types/reschedule';

const PRESET_DURATIONS = [15, 30, 45, 60, 90];

interface RescheduleDurationSheetProps {
  target: RescheduleTarget;
  visible: boolean;
  onClose: () => void;
}

export function RescheduleDurationSheet({ target, visible, onClose }: RescheduleDurationSheetProps) {
  const theme = useTheme();
  const changeDuration = useChangeDuration();
  const [customMinutes, setCustomMinutes] = useState(String(target.durationMinutes ?? 30));

  const handleSelect = async (minutes: number) => {
    await changeDuration.mutateAsync({ target, durationMinutes: minutes });
    onClose();
  };

  const handleCustomSave = async () => {
    const parsed = Number(customMinutes);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 480) return;
    await handleSelect(Math.round(parsed));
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
          <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>Change Duration</Text>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            {PRESET_DURATIONS.map((minutes) => (
              <Pressable
                key={minutes}
                onPress={() => void handleSelect(minutes)}
                style={{
                  paddingHorizontal: theme.spacing.lg,
                  paddingVertical: theme.spacing.sm,
                  borderRadius: theme.radii.lg,
                  backgroundColor: theme.colors.surface,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                }}
              >
                <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textPrimary }}>
                  {minutes >= 60 ? '1 hour' : `${minutes} min`}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={{ gap: theme.spacing.sm }}>
            <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>CUSTOM (MINUTES)</Text>
            <TextInput
              keyboardType="number-pad"
              value={customMinutes}
              onChangeText={(value) => setCustomMinutes(value.replace(/[^\d]/g, ''))}
              placeholder="e.g. 28"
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
          </View>

          <Button label="Save Changes" loading={changeDuration.isPending} onPress={() => void handleCustomSave()} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
