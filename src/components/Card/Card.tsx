import { ReactNode } from 'react';
import { Pressable, PressableProps, StyleSheet, View, ViewStyle } from 'react-native';

import { theme, Shadow } from '@/styles/theme';

export type CardVariant = 'elevated' | 'outlined' | 'filled';

export interface CardProps extends Omit<PressableProps, 'children'> {
  children: ReactNode;
  variant?: CardVariant;
  shadow?: Shadow;
  padding?: keyof typeof theme.spacing;
}

export function Card({
  children,
  variant = 'elevated',
  shadow = 'md',
  padding = 'lg',
  disabled,
  style,
  ...props
}: CardProps) {
  const isPressable = !!props.onPress;

  const cardStyle = [
    styles.base,
    variantStyles[variant],
    variant === 'elevated' && theme.shadows[shadow],
    { padding: theme.spacing[padding] },
    style as ViewStyle,
  ];

  if (isPressable) {
    return (
      <Pressable
        disabled={disabled}
        style={({ pressed }) => [...cardStyle, pressed && !disabled && styles.pressed]}
        {...props}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    borderRadius: theme.radii.xl,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.92,
  },
});

const variantStyles = StyleSheet.create({
  elevated: {
    backgroundColor: theme.colors.surface,
  },
  outlined: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  filled: {
    backgroundColor: theme.colors.backgroundSecondary,
  },
});
