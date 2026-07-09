import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { ProgressBar } from '@/components/ProgressBar';
import { useTheme } from '@/styles/createTheme';
import type { TodayGoalStripItem } from '@/types/today';

interface DreamCardProps {
  goal: TodayGoalStripItem;
  onPress?: () => void;
}

export function DreamCard({ goal, onPress }: DreamCardProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={{
        width: 232,
        padding: theme.spacing.md,
        borderRadius: theme.radii['2xl'],
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        gap: theme.spacing.sm,
        ...theme.shadows.sm,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: theme.colors.primaryMuted,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons color={goal.iconColor} name={goal.icon as keyof typeof Ionicons.glyphMap} size={18} />
        </View>
        <Text
          numberOfLines={1}
          style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary, flex: 1 }}
        >
          {goal.title}
        </Text>
        <Text style={{ ...theme.typography.label, color: theme.colors.primary }}>{goal.progress}%</Text>
      </View>
      <ProgressBar progress={goal.progress / 100} size="sm" />
      {goal.nextStepText ? (
        <Text numberOfLines={2} style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
          {goal.nextStepText}
        </Text>
      ) : null}
    </Pressable>
  );
}
