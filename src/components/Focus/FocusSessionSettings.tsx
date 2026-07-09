import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';

import { formatBreakLabel } from '@/lib/focusTimer';
import { useTheme } from '@/styles/createTheme';

interface FocusSessionSettingsProps {
  doNotDisturb: boolean;
  breakMinutes: number;
  disabled?: boolean;
  onDoNotDisturbChange: (value: boolean) => void;
  onAfterSessionPress: () => void;
}

export function FocusSessionSettings({
  doNotDisturb,
  breakMinutes,
  disabled = false,
  onDoNotDisturbChange,
  onAfterSessionPress,
}: FocusSessionSettingsProps) {
  const theme = useTheme();

  return (
    <View
      style={{
        borderRadius: theme.radii.xl,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        overflow: 'hidden',
        ...theme.shadows.sm,
      }}
    >
      <View style={{ paddingHorizontal: theme.spacing.md, paddingTop: theme.spacing.md, paddingBottom: theme.spacing.sm }}>
        <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>FOCUS SESSION SETTINGS</Text>
      </View>

      <SettingsRow
        disabled={disabled}
        icon="notifications-off-outline"
        subtitle="Silence notifications"
        title="Do Not Disturb"
        trailing={
          <Switch
            disabled={disabled}
            thumbColor={theme.colors.textOnPrimary}
            trackColor={{ false: theme.colors.borderStrong, true: theme.colors.primary }}
            value={doNotDisturb}
            onValueChange={onDoNotDisturbChange}
          />
        }
      />

      <View style={{ height: 1, backgroundColor: theme.colors.border, marginHorizontal: theme.spacing.md }} />

      <Pressable disabled={disabled} onPress={onAfterSessionPress}>
        <SettingsRow
          disabled={disabled}
          icon="refresh-outline"
          subtitle="Take a short break"
          title="After session"
          trailing={
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
              <Text style={{ ...theme.typography.bodySmall, color: theme.colors.primary }}>
                {formatBreakLabel(breakMinutes)}
              </Text>
              <Ionicons color={theme.colors.textMuted} name="chevron-forward" size={16} />
            </View>
          }
        />
      </Pressable>
    </View>
  );
}

function SettingsRow({
  icon,
  title,
  subtitle,
  trailing,
  disabled = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  trailing: ReactNode;
  disabled?: boolean;
}) {
  const theme = useTheme();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        padding: theme.spacing.md,
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 18,
          backgroundColor: theme.colors.backgroundSecondary,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons color={theme.colors.textSecondary} name={icon} size={18} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
          {title}
        </Text>
        <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>{subtitle}</Text>
      </View>
      {trailing}
    </View>
  );
}
