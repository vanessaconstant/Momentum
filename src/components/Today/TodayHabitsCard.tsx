import { Pressable, ScrollView, Text, View } from 'react-native';

import { useToggleHabitCompletion } from '@/hooks/queries/useHabitCompletions';
import { startOfLocalDay } from '@/lib/dateUtils';
import { useTheme } from '@/styles/createTheme';
import type { TodayHabitStripItem } from '@/types/today';

import { HabitProgressItem } from './HabitProgressItem';

interface TodayHabitsCardProps {
  habits: TodayHabitStripItem[];
  onViewAllPress?: () => void;
  onHabitPress?: (habit: TodayHabitStripItem) => void;
}

export function TodayHabitsCard({ habits, onViewAllPress, onHabitPress }: TodayHabitsCardProps) {
  const theme = useTheme();
  const toggleHabit = useToggleHabitCompletion();
  const todayKey = startOfLocalDay().toISOString().slice(0, 10);

  if (habits.length === 0) return null;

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
        <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>TODAY&apos;S HABITS</Text>
        <Pressable onPress={onViewAllPress} hitSlop={8}>
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.primary }}>View all</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.md }}
      >
        {habits.map((habit) => (
          <HabitProgressItem
            key={habit.id}
            habit={habit}
            onPress={() => {
              void toggleHabit.mutateAsync({ habitId: habit.id, completedOn: todayKey });
              onHabitPress?.(habit);
            }}
          />
        ))}
      </ScrollView>
    </View>
  );
}
