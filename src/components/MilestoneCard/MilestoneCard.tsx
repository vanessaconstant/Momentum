import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { ProgressBar } from '@/components/ProgressBar';
import { useTheme } from '@/styles/createTheme';
import type { TodayNextMilestoneItem } from '@/types/today';

interface MilestoneCardProps {
  milestone: TodayNextMilestoneItem;
  onPress?: () => void;
}

export function MilestoneCard({ milestone, onPress }: MilestoneCardProps) {
  const theme = useTheme();
  const progress = milestone.showNumericProgress
    ? milestone.target > 0
      ? milestone.current / milestone.target
      : 0
    : milestone.current > 0
      ? 1
      : 0;
  const remaining = milestone.showNumericProgress
    ? Math.max(0, milestone.target - milestone.current)
    : 0;

  return (
    <Pressable
      style={{
        marginHorizontal: theme.spacing.lg,
        padding: theme.spacing.lg,
        borderRadius: theme.radii.xl,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        gap: theme.spacing.md,
        ...theme.shadows.sm,
      }}
      onPress={onPress}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: theme.radii.md,
              backgroundColor: theme.colors.primaryMuted,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons color={theme.colors.primary} name="trophy-outline" size={18} />
          </View>
          <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>NEXT MILESTONE</Text>
        </View>
        <Ionicons color={theme.colors.textMuted} name="chevron-forward" size={18} />
      </View>
      <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>{milestone.title}</Text>

      {milestone.goalTitle || milestone.projectTitle ? (
        <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
          {[milestone.goalTitle, milestone.projectTitle].filter(Boolean).join(' · ')}
        </Text>
      ) : null}

      {milestone.showNumericProgress ? (
        <>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
              {milestone.current.toLocaleString()} → {milestone.target.toLocaleString()} {milestone.unit}
            </Text>
            <Text style={{ ...theme.typography.label, color: theme.colors.primary }}>
              {Math.round(progress * 100)}%
            </Text>
          </View>
          <ProgressBar progress={progress} size="md" />
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
            {remaining.toLocaleString()} {milestone.unit} remaining
          </Text>
        </>
      ) : (
        <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
          Ready when you are.
        </Text>
      )}

      {milestone.suggestedNextStep ? (
        <View
          style={{
            padding: theme.spacing.md,
            borderRadius: theme.radii.lg,
            backgroundColor: theme.colors.primaryMuted,
            gap: theme.spacing.xxs,
          }}
        >
          <Text style={{ ...theme.typography.caption, fontSize: 10, textTransform: 'none', color: theme.colors.primary }}>
            Suggested next step
          </Text>
          <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.medium, color: theme.colors.textPrimary }}>
            {milestone.suggestedNextStep}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
