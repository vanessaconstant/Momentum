import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  Text,
  ViewStyle,
} from 'react-native';

import { useTheme } from '@/styles/createTheme';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<PressableProps, 'children'> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  ...props
}: ButtonProps) {
  const theme = useTheme();
  const isDisabled = disabled || loading;
  const sizeConfig = theme.componentSizes.button[size];

  const bg: Record<ButtonVariant, ViewStyle> = {
    primary: { backgroundColor: theme.colors.primary },
    secondary: { backgroundColor: theme.colors.primaryLight },
    outline: { backgroundColor: theme.colors.transparent, borderWidth: 1.5, borderColor: theme.colors.primary },
    ghost: { backgroundColor: theme.colors.transparent },
  };

  const labelColor: Record<ButtonVariant, string> = {
    primary: theme.colors.textOnPrimary,
    secondary: theme.colors.primary,
    outline: theme.colors.primary,
    ghost: theme.colors.primary,
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        {
          borderRadius: theme.radii.lg,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          height: sizeConfig.height,
          paddingHorizontal: sizeConfig.paddingHorizontal,
          opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
          width: fullWidth ? '100%' : undefined,
        },
        bg[variant],
        style as ViewStyle,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={labelColor[variant]} size="small" />
      ) : (
        <Text
          style={[
            { textAlign: 'center' },
            size === 'sm' ? theme.typography.buttonSmall : theme.typography.button,
            { color: labelColor[variant] },
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}
