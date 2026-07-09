import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { ProgressBar } from '@/components/ProgressBar';
import { getMomentumLabel } from '@/lib/momentum';
import { useTheme } from '@/styles/createTheme';
import type { TodayGoalStripItem } from '@/types/today';

interface GoalStripProps {
  goals: TodayGoalStripItem[];
  onGoalPress?: (goal: TodayGoalStripItem) => void;
}

function momentumColor(theme: ReturnType<typeof useTheme>, momentum: TodayGoalStripItem['momentum']) {
  if (momentum === 'strong') return theme.colors.success;
  if (momentum === 'building') return theme.colors.primary;
  if (momentum === 'needs-attention') return theme.colors.warning;
  return theme.colors.textMuted;
}

export function GoalStrip({ goals, onGoalPress }: GoalStripProps) {
  const theme = useTheme();

  if (goals.length === 0) return null;

  return (
    <View style={{ gap: theme.spacing.md }}>
      <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary, paddingHorizontal: theme.spacing.lg }}>
        MY GOALS
      </Text>
      <ScrollView
        horizontal
        contentContainerStyle={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.md }}
        showsHorizontalScrollIndicator={false}
      >
        {goals.map((goal) => (
          <Pressable
            key={goal.id}
            style={{
              width: 148,
              padding: theme.spacing.md,
              borderRadius: theme.radii.xl,
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
              gap: theme.spacing.xs,
            }}
            onPress={() => onGoalPress?.(goal)}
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
              <Ionicons
                color={goal.iconColor}
                name={goal.icon as keyof typeof Ionicons.glyphMap}
                size={18}
              />
            </View>
            <Text
              numberOfLines={2}
              style={{
                ...theme.typography.bodySmall,
                fontWeight: theme.fontWeight.semibold,
                color: theme.colors.textPrimary,
                marginTop: theme.spacing.xs,
              }}
            >
              {goal.title}
            </Text>
            <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>{goal.progress}%</Text>
            {goal.weeklyChange ? (
              <Text style={{ ...theme.typography.caption, fontSize: 10, textTransform: 'none', color: theme.colors.success }}>
                +{goal.weeklyChange}% this week
              </Text>
            ) : (
              <View style={{ height: 14 }} />
            )}
            <ProgressBar progress={goal.progress / 100} size="sm" />
            {goal.momentum ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xxs, marginTop: theme.spacing.xxs }}>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: momentumColor(theme, goal.momentum) }} />
                <Text style={{ ...theme.typography.caption, fontSize: 9, textTransform: 'none', color: theme.colors.textMuted }}>
                  Momentum: {getMomentumLabel(goal.momentum)}
                </Text>
              </View>
            ) : null}
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
