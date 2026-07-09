import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { ProgressBar } from '@/components/ProgressBar';
import { getMomentumLabel } from '@/mocks/today';
import { useTheme } from '@/styles/createTheme';
import type { MockGoalDetail } from '@/mocks/goals';

interface GoalListCardProps {
  goal: MockGoalDetail;
  onPress?: () => void;
}

function momentumColor(theme: ReturnType<typeof useTheme>, momentum: MockGoalDetail['momentum']) {
  if (momentum === 'strong') return theme.colors.success;
  if (momentum === 'building') return theme.colors.primary;
  return theme.colors.warning;
}

export function GoalListCard({ goal, onPress }: GoalListCardProps) {
  const theme = useTheme();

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
      <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: theme.radii.lg,
            backgroundColor: theme.colors.primaryMuted,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons color={goal.iconColor} name={goal.icon as keyof typeof Ionicons.glyphMap} size={24} />
        </View>
        <View style={{ flex: 1, gap: theme.spacing.xxs }}>
          <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>{goal.title}</Text>
          <Text numberOfLines={2} style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
            {goal.description}
          </Text>
        </View>
        <Ionicons color={theme.colors.textMuted} name="chevron-forward" size={20} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ ...theme.typography.h3, color: theme.colors.primary }}>{goal.progress}%</Text>
        {goal.weeklyChange ? (
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.success }}>+{goal.weeklyChange}% this week</Text>
        ) : (
          <View />
        )}
      </View>
      <ProgressBar progress={goal.progress / 100} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: momentumColor(theme, goal.momentum) }} />
        <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
          Momentum: {getMomentumLabel(goal.momentum)}
        </Text>
      </View>
      <View
        style={{
          padding: theme.spacing.md,
          borderRadius: theme.radii.lg,
          backgroundColor: theme.colors.backgroundSecondary,
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.sm,
        }}
      >
        <Ionicons color={theme.colors.primary} name="trophy-outline" size={16} />
        <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary, flex: 1 }}>
          Next: {goal.nextMilestone}
        </Text>
      </View>
      <Text style={{ ...theme.typography.caption, fontSize: 11, textTransform: 'none', color: theme.colors.textMuted }}>
        {goal.milestonesCompleted} of {goal.milestonesTotal} milestones completed
      </Text>
    </Pressable>
  );
}

interface SegmentTabsProps<T extends string> {
  tabs: { id: T; label: string }[];
  active: T;
  onChange: (id: T) => void;
}

export function SegmentTabs<T extends string>({ tabs, active, onChange }: SegmentTabsProps<T>) {
  const theme = useTheme();

  return (
    <ScrollView
      horizontal
      contentContainerStyle={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.sm }}
      showsHorizontalScrollIndicator={false}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <Pressable
            key={tab.id}
            style={{
              paddingHorizontal: theme.spacing.lg,
              paddingVertical: theme.spacing.sm,
              borderRadius: theme.radii.full,
              backgroundColor: isActive ? theme.colors.primary : theme.colors.transparent,
              borderWidth: 1,
              borderColor: isActive ? theme.colors.primary : theme.colors.border,
            }}
            onPress={() => onChange(tab.id)}
          >
            <Text
              style={{
                ...theme.typography.bodySmall,
                fontWeight: theme.fontWeight.medium,
                color: isActive ? theme.colors.textOnPrimary : theme.colors.textSecondary,
              }}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
