import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/styles/createTheme';

interface BottomActionBarProps {
  isCompleted: boolean;
  saving?: boolean;
  onDelete: () => void;
  onToggleComplete: () => void;
}

export function BottomActionBar({ isCompleted, saving, onDelete, onToggleComplete }: BottomActionBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: theme.spacing.lg,
        paddingTop: theme.spacing.md,
        paddingBottom: Math.max(insets.bottom, theme.spacing.md),
        backgroundColor: theme.colors.background,
        borderTopWidth: 1,
        borderTopColor: theme.colors.border,
        flexDirection: 'row',
        gap: theme.spacing.md,
      }}
    >
      <Pressable
        onPress={onDelete}
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: theme.spacing.xs,
          paddingVertical: theme.spacing.md,
          borderRadius: theme.radii.xl,
          borderWidth: 1,
          borderColor: theme.colors.error,
          backgroundColor: theme.colors.errorBackground,
        }}
      >
        <Ionicons color={theme.colors.error} name="trash-outline" size={18} />
        <Text style={{ ...theme.typography.buttonSmall, color: theme.colors.error }}>Delete Task</Text>
      </Pressable>

      <Pressable
        onPress={onToggleComplete}
        disabled={saving}
        style={{
          flex: 1.4,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: theme.spacing.xs,
          paddingVertical: theme.spacing.md,
          borderRadius: theme.radii.xl,
          backgroundColor: theme.colors.primary,
          opacity: saving ? 0.7 : 1,
        }}
      >
        <Ionicons color={theme.colors.textOnPrimary} name={isCompleted ? 'refresh-outline' : 'checkmark-circle-outline'} size={18} />
        <Text style={{ ...theme.typography.buttonSmall, color: theme.colors.textOnPrimary }}>
          {isCompleted ? 'Mark as Incomplete' : 'Mark as Complete'}
        </Text>
      </Pressable>
    </View>
  );
}
