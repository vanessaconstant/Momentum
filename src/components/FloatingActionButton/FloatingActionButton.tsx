import { ActivityIndicator, Pressable, PressableProps, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/styles/createTheme';

export interface FloatingActionButtonProps extends Omit<PressableProps, 'children'> {
  icon: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  accessibilityLabel: string;
}

export function FloatingActionButton({
  icon,
  loading = false,
  disabled = false,
  accessibilityLabel,
  style,
  ...props
}: FloatingActionButtonProps) {
  const theme = useTheme();
  const isDisabled = disabled || loading;
  const size = theme.componentSizes.fab.size;
  const iconSize = theme.componentSizes.fab.iconSize;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: theme.colors.fabBackground,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: isDisabled ? 0.5 : pressed ? 0.9 : 1,
          ...theme.shadows.lg,
        },
        style as ViewStyle,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={theme.colors.textOnPrimary} size="small" />
      ) : (
        <Ionicons color={theme.colors.textOnPrimary} name={icon} size={iconSize} />
      )}
    </Pressable>
  );
}
