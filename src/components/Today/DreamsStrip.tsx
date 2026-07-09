import { Pressable, ScrollView, Text, View } from 'react-native';

import { DreamCard } from '@/components/Today/DreamCard';
import { useTheme } from '@/styles/createTheme';
import type { TodayGoalStripItem } from '@/types/today';

interface DreamsStripProps {
  goals: TodayGoalStripItem[];
  onGoalPress?: (goal: TodayGoalStripItem) => void;
  onViewAllPress?: () => void;
}

export function DreamsStrip({ goals, onGoalPress, onViewAllPress }: DreamsStripProps) {
  const theme = useTheme();
  const displayGoals = goals.slice(0, 3);

  return (
    <View style={{ gap: theme.spacing.md }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: theme.spacing.lg,
        }}
      >
        <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>MY DREAMS</Text>
        <Pressable onPress={onViewAllPress} hitSlop={8}>
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.primary }}>View all</Text>
        </Pressable>
      </View>

      {displayGoals.length === 0 ? (
        <Text style={{ ...theme.typography.body, color: theme.colors.textMuted, paddingHorizontal: theme.spacing.lg }}>
          Add up to 3 dreams to guide your days.
        </Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.md }}
        >
          {displayGoals.map((goal) => (
            <DreamCard key={goal.id} goal={goal} onPress={() => onGoalPress?.(goal)} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}
