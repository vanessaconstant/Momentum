import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, ViewStyle } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface StartFocusButtonProps {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  style?: ViewStyle;
}

export function StartFocusButton({
  label,
  icon = 'play',
  onPress,
  variant = 'primary',
  style,
}: StartFocusButtonProps) {
  const theme = useTheme();

  const styles = {
    primary: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
      textColor: theme.colors.textOnPrimary,
      iconColor: theme.colors.textOnPrimary,
    },
    secondary: {
      backgroundColor: theme.colors.primaryMuted,
      borderColor: theme.colors.primaryMuted,
      textColor: theme.colors.primary,
      iconColor: theme.colors.primary,
    },
    ghost: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      textColor: theme.colors.textPrimary,
      iconColor: theme.colors.textPrimary,
    },
  }[variant];

  return (
    <Pressable
      onPress={onPress}
      style={[
        {
          height: 56,
          borderRadius: theme.radii['2xl'],
          backgroundColor: styles.backgroundColor,
          borderWidth: 1,
          borderColor: styles.borderColor,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: theme.spacing.sm,
          ...theme.shadows.md,
        },
        style,
      ]}
    >
      {icon ? <Ionicons color={styles.iconColor} name={icon} size={18} /> : null}
      <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: styles.textColor }}>
        {label}
      </Text>
    </Pressable>
  );
}
