import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { DetailCard, DetailDivider, EditableInfoRow } from '@/components/TaskDetail/EditableInfoRow';
import { REPEAT_LABELS, formatReminderQuickLabel } from '@/lib/taskDetailPresentation';
import { useTheme } from '@/styles/createTheme';
import type { ReminderOption } from '@/types/createTask';
import type { RepeatOption } from '@/types/taskDetail';

interface ReminderRowProps {
  enabled: boolean;
  option: ReminderOption | null;
  onPress: () => void;
}

export function ReminderRow({ enabled, option, onPress }: ReminderRowProps) {
  const theme = useTheme();

  return (
    <EditableInfoRow
      icon="notifications-outline"
      iconBackground={theme.colors.categoryHabit}
      iconColor={theme.colors.categoryHabitText}
      title="Reminder"
      value={formatReminderQuickLabel(enabled, option)}
      onPress={onPress}
    />
  );
}

interface RepeatRowProps {
  repeat: RepeatOption;
  onPress: () => void;
}

export function RepeatRow({ repeat, onPress }: RepeatRowProps) {
  const theme = useTheme();

  return (
    <EditableInfoRow
      icon="repeat-outline"
      iconBackground={theme.colors.categoryEvent}
      iconColor={theme.colors.categoryEventText}
      title="Repeat"
      value={REPEAT_LABELS[repeat]}
      onPress={onPress}
    />
  );
}

interface AIPlanningDetailCardProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
}

export function AIPlanningDetailCard({ enabled, onToggle }: AIPlanningDetailCardProps) {
  const theme = useTheme();

  return (
    <DetailCard>
      <Pressable
        onPress={() => onToggle(!enabled)}
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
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
          <Ionicons color={theme.colors.primary} name="sparkles-outline" size={18} />
        </View>
        <View style={{ flex: 1, gap: theme.spacing.xs }}>
          <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
            AI Scheduling
          </Text>
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary, lineHeight: 20 }}>
            Allow Momentum to intelligently move or recommend better times for this task if priorities change.
          </Text>
          <Text style={{ ...theme.typography.caption, textTransform: 'none', color: enabled ? theme.colors.primary : theme.colors.textMuted }}>
            {enabled ? 'Enabled' : 'Disabled — task stays fixed'}
          </Text>
        </View>
        <Ionicons
          color={enabled ? theme.colors.primary : theme.colors.textMuted}
          name={enabled ? 'toggle' : 'toggle-outline'}
          size={28}
        />
      </Pressable>
    </DetailCard>
  );
}

export function ReminderRepeatCard({
  reminderEnabled,
  reminderOption,
  repeat,
  onReminderPress,
  onRepeatPress,
}: {
  reminderEnabled: boolean;
  reminderOption: ReminderOption | null;
  repeat: RepeatOption;
  onReminderPress: () => void;
  onRepeatPress: () => void;
}) {
  return (
    <DetailCard>
      <ReminderRow enabled={reminderEnabled} option={reminderOption} onPress={onReminderPress} />
      <DetailDivider />
      <RepeatRow repeat={repeat} onPress={onRepeatPress} />
    </DetailCard>
  );
}
