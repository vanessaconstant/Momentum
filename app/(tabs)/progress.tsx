import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { ProgressBar } from '@/components/ProgressBar';
import { ScreenHeader } from '@/components/ScreenHeader/ScreenHeader';
import { useGoals, useHabits, useMilestones, useProjects } from '@/hooks/queries';
import { computeWeightedProgress } from '@/lib/progress';
import { useTheme } from '@/styles/createTheme';
import type { Habit } from '@/types/entities';

function formatFrequency(frequency: Habit['frequency']): string {
  if (frequency === 'daily') return 'Daily';
  if (frequency === 'weekly') return 'Weekly';
  return 'Custom';
}

export default function ProgressScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { data: goals = [], isLoading: goalsLoading } = useGoals();
  const { data: projects = [] } = useProjects();
  const { data: milestones = [], isLoading: milestonesLoading } = useMilestones();
  const { data: habits = [], isLoading: habitsLoading } = useHabits();

  const activeGoals = goals.filter((goal) => goal.status === 'active');
  const isLoading = goalsLoading || milestonesLoading;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top']}>
      <ScreenHeader leftIcon={null} title="Progress" />
      <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, gap: theme.spacing.lg, paddingBottom: 100 }}>
        <View style={{ gap: theme.spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>HABITS</Text>
            <Pressable onPress={() => router.push('/habit/new')} hitSlop={8}>
              <Text style={{ ...theme.typography.bodySmall, color: theme.colors.primary }}>New habit</Text>
            </Pressable>
          </View>

          {habitsLoading ? (
            <ActivityIndicator color={theme.colors.primary} />
          ) : habits.length === 0 ? (
            <View
              style={{
                padding: theme.spacing.lg,
                borderRadius: theme.radii.lg,
                backgroundColor: theme.colors.surface,
                borderWidth: 1,
                borderColor: theme.colors.border,
                gap: theme.spacing.md,
              }}
            >
              <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>
                Build consistency with daily habits. They affect momentum and streaks — not goal progress.
              </Text>
              <Button label="Create habit" onPress={() => router.push('/habit/new')} />
            </View>
          ) : (
            habits.map((habit) => (
              <Pressable
                key={habit.id}
                onPress={() => router.push(`/habit/${habit.id}`)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.spacing.md,
                  padding: theme.spacing.md,
                  borderRadius: theme.radii.lg,
                  backgroundColor: theme.colors.surface,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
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
                  <Ionicons color={theme.colors.primary} name="leaf-outline" size={18} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.medium, color: theme.colors.textPrimary }}>
                    {habit.title}
                  </Text>
                  <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
                    {formatFrequency(habit.frequency)} · {habit.current_streak} day streak
                  </Text>
                </View>
                <Ionicons color={theme.colors.textMuted} name="chevron-forward" size={18} />
              </Pressable>
            ))
          )}
        </View>

        <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>GOAL PROGRESS</Text>

        {isLoading ? (
          <ActivityIndicator color={theme.colors.primary} />
        ) : activeGoals.length === 0 ? (
          <Text style={{ ...theme.typography.body, color: theme.colors.textMuted }}>
            Milestone progress will appear here after you approve a plan.
          </Text>
        ) : (
          activeGoals.map((goal) => {
            const goalProjects = projects.filter((project) => project.goal_id === goal.id);
            const goalMilestones = milestones.filter((milestone) =>
              goalProjects.some((project) => project.id === milestone.project_id),
            );
            const progress = computeWeightedProgress(goalMilestones);

            return (
              <View
                key={goal.id}
                style={{
                  padding: theme.spacing.lg,
                  borderRadius: theme.radii.lg,
                  backgroundColor: theme.colors.surface,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  gap: theme.spacing.sm,
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
                    {goal.title}
                  </Text>
                  <Text style={{ ...theme.typography.label, color: theme.colors.primary }}>{progress}%</Text>
                </View>
                <ProgressBar progress={progress / 100} />
                <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
                  Based on {goalMilestones.length} milestone{goalMilestones.length === 1 ? '' : 's'}
                </Text>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
