import { Ionicons } from '@expo/vector-icons';
import { Pressable, Switch, Text, View } from 'react-native';

import { getReminderLabel } from '@/lib/createTaskOptions';
import { useTheme } from '@/styles/createTheme';
import type { ReminderOption } from '@/types/createTask';

interface ReminderSectionProps {
  enabled: boolean;
  option: ReminderOption | null;
  onToggle: (enabled: boolean) => void;
  onPressOptions: () => void;
}

export function ReminderSection({ enabled, option, onToggle, onPressOptions }: ReminderSectionProps) {
  const theme = useTheme();
  const reminderLabel = getReminderLabel(option);

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>REMINDER (OPTIONAL)</Text>
      <View
        style={{
          borderRadius: theme.radii.xl,
          backgroundColor: theme.colors.surface,
          borderWidth: 1,
          borderColor: theme.colors.border,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.md,
            padding: theme.spacing.lg,
          }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: theme.radii.md,
              backgroundColor: theme.colors.primaryMuted,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons color={theme.colors.primary} name="notifications-outline" size={18} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
              Reminders
            </Text>
            <Text style={{ ...theme.typography.caption, textTransform: 'none', color: theme.colors.textMuted }}>
              Get reminded about this task
            </Text>
          </View>
          <Switch
            value={enabled}
            onValueChange={onToggle}
            trackColor={{ false: theme.colors.borderStrong, true: theme.colors.primary }}
            thumbColor={theme.colors.textOnPrimary}
          />
        </View>

        {enabled ? (
          <Pressable
            onPress={onPressOptions}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: theme.spacing.lg,
              paddingBottom: theme.spacing.lg,
              paddingTop: theme.spacing.xs,
              borderTopWidth: 1,
              borderTopColor: theme.colors.border,
            }}
          >
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.primary }}>
              {reminderLabel ?? 'Choose reminder time'}
            </Text>
            <Ionicons color={theme.colors.textMuted} name="chevron-forward" size={16} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
