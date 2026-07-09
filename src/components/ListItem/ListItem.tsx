import { ReactNode } from 'react';
import { Pressable, PressableProps, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { theme } from '@/styles/theme';

export interface ListItemProps extends Omit<PressableProps, 'children' | 'style'> {
  title: string;
  subtitle?: string;
  leftAccessory?: ReactNode;
  rightAccessory?: ReactNode;
  disabled?: boolean;
  containerStyle?: ViewStyle;
}

export function ListItem({
  title,
  subtitle,
  leftAccessory,
  rightAccessory,
  disabled = false,
  containerStyle,
  onPress,
  ...props
}: ListItemProps) {
  const content = (
    <>
      {leftAccessory ? <View style={styles.left}>{leftAccessory}</View> : null}
      <View style={styles.textGroup}>
        <Text numberOfLines={1} style={[styles.title, disabled && styles.disabledText]}>
          {title}
        </Text>
        {subtitle ? (
          <Text numberOfLines={2} style={[styles.subtitle, disabled && styles.disabledText]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {rightAccessory ? <View style={styles.right}>{rightAccessory}</View> : null}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        style={({ pressed }) => [
          styles.container,
          disabled && styles.disabled,
          pressed && !disabled && styles.pressed,
          containerStyle,
        ]}
        onPress={onPress}
        {...props}
      >
        {content}
      </Pressable>
    );
  }

  return <View style={[styles.container, disabled && styles.disabled, containerStyle]}>{content}</View>;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: theme.componentSizes.listItem.minHeight,
    paddingHorizontal: theme.componentSizes.listItem.paddingHorizontal,
    paddingVertical: theme.componentSizes.listItem.paddingVertical,
    gap: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  pressed: {
    backgroundColor: theme.colors.backgroundSecondary,
  },
  disabled: {
    opacity: 0.5,
  },
  left: {
    flexShrink: 0,
  },
  textGroup: {
    flex: 1,
    gap: theme.spacing.xxs,
  },
  right: {
    flexShrink: 0,
  },
  title: {
    ...theme.typography.body,
    fontWeight: theme.fontWeight.medium,
    color: theme.colors.textPrimary,
  },
  subtitle: {
    ...theme.typography.bodySmall,
    color: theme.colors.textSecondary,
  },
  disabledText: {
    color: theme.colors.textMuted,
  },
});
