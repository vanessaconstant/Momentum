import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface TaskDetailRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconBackground: string;
  iconColor: string;
  title: string;
  subtitle: string;
  value?: string | null;
  disabled?: boolean;
  onPress?: () => void;
}

export function TaskDetailRow({
  icon,
  iconBackground,
  iconColor,
  title,
  subtitle,
  value,
  disabled = false,
  onPress,
}: TaskDetailRowProps) {
  const theme = useTheme();

  return (
    <Pressable
      disabled={disabled || !onPress}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.md,
        opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
      })}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: theme.radii.md,
          backgroundColor: iconBackground,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons color={iconColor} name={icon} size={18} />
      </View>

      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
          {title}
        </Text>
        <Text style={{ ...theme.typography.caption, textTransform: 'none', color: theme.colors.textMuted }}>{subtitle}</Text>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs, maxWidth: '36%' }}>
        {value ? (
          <Text numberOfLines={1} style={{ ...theme.typography.bodySmall, color: theme.colors.primary }}>
            {value}
          </Text>
        ) : (
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.primary }}>Optional</Text>
        )}
        {onPress ? <Ionicons color={theme.colors.textMuted} name="chevron-forward" size={16} /> : null}
      </View>
    </Pressable>
  );
}

interface TaskDetailsCardProps {
  children: ReactNode;
}

export function TaskDetailsCard({ children }: TaskDetailsCardProps) {
  const theme = useTheme();

  return (
    <View
      style={{
        borderRadius: theme.radii.xl,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        overflow: 'hidden',
      }}
    >
      {children}
    </View>
  );
}

export function TaskDetailDivider() {
  const theme = useTheme();
  return <View style={{ height: 1, backgroundColor: theme.colors.border, marginLeft: 68 }} />;
}
