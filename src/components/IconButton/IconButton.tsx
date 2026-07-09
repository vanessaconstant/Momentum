import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, PressableProps, StyleSheet, ViewStyle } from 'react-native';

import { theme } from '@/styles/theme';

export type IconButtonVariant = 'default' | 'primary' | 'ghost';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps extends Omit<PressableProps, 'children'> {
  icon: keyof typeof Ionicons.glyphMap;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  loading?: boolean;
  accessibilityLabel: string;
}

export function IconButton({
  icon,
  variant = 'default',
  size = 'md',
  loading = false,
  disabled = false,
  accessibilityLabel,
  style,
  ...props
}: IconButtonProps) {
  const isDisabled = disabled || loading;
  const sizeConfig = theme.componentSizes.iconButton[size];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        variantStyles[variant],
        {
          width: sizeConfig.size,
          height: sizeConfig.size,
          borderRadius: theme.radii.full,
          opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
        },
        style as ViewStyle,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={iconColors[variant]} size="small" />
      ) : (
        <Ionicons color={iconColors[variant]} name={icon} size={sizeConfig.iconSize} />
      )}
    </Pressable>
  );
}

const iconColors = {
  default: theme.colors.textPrimary,
  primary: theme.colors.primary,
  ghost: theme.colors.textSecondary,
} as const;

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const variantStyles = StyleSheet.create({
  default: {
    backgroundColor: theme.colors.backgroundTertiary,
  },
  primary: {
    backgroundColor: theme.colors.primaryLight,
  },
  ghost: {
    backgroundColor: theme.colors.transparent,
  },
});
