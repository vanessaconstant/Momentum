import { Modal, Pressable, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { formatMinutesLabel, timeToMinutes, useDayScheduleStore } from '@/stores/dayScheduleStore';
import { useTheme } from '@/styles/createTheme';

interface AdjustDaySheetProps {
  visible: boolean;
  onClose: () => void;
}

export function AdjustDaySheet({ visible, onClose }: AdjustDaySheetProps) {
  const theme = useTheme();
  const wakeTime = useDayScheduleStore((state) => state.wakeTime);
  const sleepTime = useDayScheduleStore((state) => state.sleepTime);
  const setWakeTime = useDayScheduleStore((state) => state.setWakeTime);
  const setSleepTime = useDayScheduleStore((state) => state.setSleepTime);

  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: theme.colors.overlay, justifyContent: 'flex-end' }} onPress={onClose}>
        <Pressable
          onPress={(event) => event.stopPropagation()}
          style={{
            backgroundColor: theme.colors.background,
            borderTopLeftRadius: theme.radii.xl,
            borderTopRightRadius: theme.radii.xl,
            padding: theme.spacing.lg,
            gap: theme.spacing.lg,
          }}
        >
          <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>Adjust day</Text>
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
            Set wake and sleep times to shape your schedule.
          </Text>

          <View style={{ gap: theme.spacing.sm }}>
            <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>WAKE TIME (HH:MM)</Text>
            <TextInput
              value={wakeTime}
              onChangeText={setWakeTime}
              placeholder="06:30"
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
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
              Preview: {formatMinutesLabel(timeToMinutes(wakeTime))}
            </Text>
          </View>

          <View style={{ gap: theme.spacing.sm }}>
            <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>SLEEP TIME (HH:MM)</Text>
            <TextInput
              value={sleepTime}
              onChangeText={setSleepTime}
              placeholder="22:30"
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
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
              Preview: {formatMinutesLabel(timeToMinutes(sleepTime))}
            </Text>
          </View>

          <Button label="Done" onPress={onClose} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
