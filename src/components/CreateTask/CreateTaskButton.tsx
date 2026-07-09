import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, Text } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface CreateTaskButtonProps {
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
}

export function CreateTaskButton({ loading = false, disabled = false, onPress }: CreateTaskButtonProps) {
  const theme = useTheme();
  const isDisabled = disabled || loading;

  return (
    <Pressable
      disabled={isDisabled}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: theme.spacing.sm,
        height: 56,
        borderRadius: theme.radii['2xl'],
        backgroundColor: theme.colors.primary,
        opacity: isDisabled ? 0.45 : 1,
        ...theme.shadows.md,
      }}
    >
      {loading ? (
        <ActivityIndicator color={theme.colors.textOnPrimary} />
      ) : (
        <>
          <Ionicons color={theme.colors.textOnPrimary} name="checkmark-circle-outline" size={22} />
          <Text style={{ ...theme.typography.button, color: theme.colors.textOnPrimary }}>Create Task</Text>
        </>
      )}
    </Pressable>
  );
}
