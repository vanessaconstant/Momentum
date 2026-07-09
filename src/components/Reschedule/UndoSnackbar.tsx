import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useUndoReschedule } from '@/hooks/queries/useReschedule';
import { useRescheduleUndoStore } from '@/stores/rescheduleUndoStore';
import { useTheme } from '@/styles/createTheme';

export function UndoSnackbar() {
  const theme = useTheme();
  const message = useRescheduleUndoStore((state) => state.message);
  const target = useRescheduleUndoStore((state) => state.target);
  const snapshot = useRescheduleUndoStore((state) => state.snapshot);
  const clear = useRescheduleUndoStore((state) => state.clear);
  const undo = useUndoReschedule();

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => clear(), 5000);
    return () => clearTimeout(timer);
  }, [message, clear]);

  if (!message || !target || !snapshot) return null;

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: theme.spacing.lg,
        right: theme.spacing.lg,
        bottom: theme.spacing['2xl'],
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: theme.spacing.md,
          paddingHorizontal: theme.spacing.lg,
          paddingVertical: theme.spacing.md,
          borderRadius: theme.radii.xl,
          backgroundColor: theme.colors.surfaceElevated,
          borderWidth: 1,
          borderColor: theme.colors.border,
          ...theme.shadows.lg,
        }}
      >
        <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textPrimary, flex: 1 }}>{message}</Text>
        <Pressable
          hitSlop={8}
          onPress={() => void undo.mutateAsync({ target, snapshot })}
          style={{
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.xs,
            borderRadius: theme.radii.full,
            backgroundColor: theme.colors.primaryMuted,
          }}
        >
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.primary, fontWeight: theme.fontWeight.semibold }}>
            Undo
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
