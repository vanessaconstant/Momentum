import { useEffect, useState } from 'react';
import { Modal, Pressable, Text } from 'react-native';

import { Button } from '@/components/Button';
import { TextInput } from '@/components/TextInput';
import { clampFocusDuration, formatDurationLabel, parseCustomDuration } from '@/lib/focusTimer';
import { useTheme } from '@/styles/createTheme';

interface CustomTimeSheetProps {
  visible: boolean;
  initialMinutes: number;
  onClose: () => void;
  onConfirm: (minutes: number) => void;
}

export function CustomTimeSheet({ visible, initialMinutes, onClose, onConfirm }: CustomTimeSheetProps) {
  const theme = useTheme();
  const [value, setValue] = useState(String(initialMinutes));
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    if (visible) {
      setValue(String(initialMinutes));
      setError(undefined);
    }
  }, [visible, initialMinutes]);

  const handleConfirm = () => {
    const parsed = parseCustomDuration(value);
    if (parsed === null) {
      setError('Enter a number between 1 and 180');
      return;
    }
    onConfirm(parsed);
    onClose();
  };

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
            gap: theme.spacing.lg,
            borderTopWidth: 1,
            borderColor: theme.colors.border,
          }}
        >
          <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>Custom time</Text>
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
            Set any duration between 1 and 180 minutes.
          </Text>

          <TextInput
            error={error}
            keyboardType="number-pad"
            label="Minutes"
            placeholder="e.g. 28"
            returnKeyType="done"
            value={value}
            onChangeText={(next) => {
              setValue(next.replace(/[^\d]/g, ''));
              setError(undefined);
            }}
          />

          {value ? (
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.primary }}>
              Preview: {formatDurationLabel(clampFocusDuration(Number(value) || initialMinutes))}
            </Text>
          ) : null}

          <Button label="Set duration" onPress={handleConfirm} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
