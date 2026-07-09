import { Ionicons } from '@expo/vector-icons';
import { Switch, Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface AIPlanningCardProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
}

export function AIPlanningCard({ enabled, onToggle }: AIPlanningCardProps) {
  const theme = useTheme();

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>AI PLANNING</Text>
      <View
        style={{
          borderRadius: theme.radii.xl,
          backgroundColor: theme.colors.surface,
          borderWidth: 1,
          borderColor: enabled ? theme.colors.primary : theme.colors.border,
          padding: theme.spacing.lg,
          gap: theme.spacing.md,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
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
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
              Let Momentum schedule this for me
            </Text>
          </View>
          <Switch
            value={enabled}
            onValueChange={onToggle}
            trackColor={{ false: theme.colors.borderStrong, true: theme.colors.primary }}
            thumbColor={theme.colors.textOnPrimary}
          />
        </View>
        <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted, lineHeight: 20 }}>
          If this task doesn&apos;t have a date or time, Momentum can recommend the best time based on your goals,
          calendar, workload, and available focus time.
        </Text>
      </View>
    </View>
  );
}
