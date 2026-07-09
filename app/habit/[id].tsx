import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { TaskCheckbox } from '@/components/TaskCheckbox';
import { useGoal, useProject } from '@/hooks/queries';
import { useHabit } from '@/hooks/queries/useHabits';
import { useHabitCompletions, useToggleHabitCompletion } from '@/hooks/queries/useHabitCompletions';
import { useOpenReschedule } from '@/hooks/useOpenReschedule';
import { formatMissedHabitLabel, getHabitMomentumImpact, getMissedHabitDates } from '@/lib/habitStreaks';
import { startOfLocalDay } from '@/lib/dateUtils';
import { useTheme } from '@/styles/createTheme';

function formatFrequency(frequency: string): string {
  if (frequency === 'daily') return 'Daily';
  if (frequency === 'weekly') return 'Weekly';
  return 'Custom schedule';
}

export default function HabitDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const habitId = typeof id === 'string' ? id : undefined;
  const todayKey = startOfLocalDay().toISOString().slice(0, 10);

  const { data: habit, isLoading } = useHabit(habitId);
  const { data: completions = [] } = useHabitCompletions(habitId);
  const toggleCompletion = useToggleHabitCompletion();
  const { data: goal } = useGoal(habit?.goal_id ?? undefined);
  const { data: project } = useProject(habit?.project_id ?? undefined);
  const { openTarget } = useOpenReschedule();

  const completionDates = useMemo(() => completions.map((row) => row.completed_on), [completions]);
  const isDoneToday = completionDates.includes(todayKey);
  const missedDates = habit ? getMissedHabitDates(habit, completionDates) : [];
  const missedLabel = formatMissedHabitLabel(missedDates);

  if (!habitId || isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={theme.colors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (!habit) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>Habit not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, gap: theme.spacing.lg, paddingBottom: 40 }}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons color={theme.colors.textPrimary} name="arrow-back" size={24} />
        </Pressable>

        <View style={{ gap: theme.spacing.xs }}>
          <Text style={{ ...theme.typography.h1, color: theme.colors.textPrimary }}>{habit.title}</Text>
          <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>
            {formatFrequency(habit.frequency)}
          </Text>
        </View>

        {goal || project ? (
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
            Linked for momentum · {[goal?.title, project?.title].filter(Boolean).join(' · ')}
          </Text>
        ) : (
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>Standalone habit</Text>
        )}

        <View
          style={{
            padding: theme.spacing.lg,
            borderRadius: theme.radii.xl,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
            gap: theme.spacing.md,
          }}
        >
          <TaskCheckbox
            checked={isDoneToday}
            label={isDoneToday ? 'Completed today' : 'Mark complete for today'}
            onPress={() => void toggleCompletion.mutateAsync({ habitId, completedOn: todayKey })}
          />
          {missedLabel ? (
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
              {missedLabel}. Pick it back up today.
            </Text>
          ) : null}
        </View>

        <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
          <View
            style={{
              flex: 1,
              padding: theme.spacing.md,
              borderRadius: theme.radii.lg,
              backgroundColor: theme.colors.primaryMuted,
              gap: theme.spacing.xs,
            }}
          >
            <Text style={{ ...theme.typography.caption, color: theme.colors.primary }}>CURRENT STREAK</Text>
            <Text style={{ ...theme.typography.h2, color: theme.colors.textPrimary }}>{habit.current_streak}</Text>
          </View>
          <View
            style={{
              flex: 1,
              padding: theme.spacing.md,
              borderRadius: theme.radii.lg,
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
              gap: theme.spacing.xs,
            }}
          >
            <Text style={{ ...theme.typography.caption, color: theme.colors.textMuted }}>BEST STREAK</Text>
            <Text style={{ ...theme.typography.h2, color: theme.colors.textPrimary }}>{habit.best_streak}</Text>
          </View>
        </View>

        <View style={{ gap: theme.spacing.xs }}>
          <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>MOMENTUM</Text>
          <Text style={{ ...theme.typography.body, color: theme.colors.textPrimary }}>
            {getHabitMomentumImpact(habit.current_streak)}
          </Text>
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
            Habits build consistency. They do not change goal progress directly.
          </Text>
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>RECENT HISTORY</Text>
          {completions.length === 0 ? (
            <Text style={{ ...theme.typography.body, color: theme.colors.textMuted }}>No completions yet.</Text>
          ) : (
            completions.slice(0, 14).map((row) => (
              <Text key={row.id} style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
                {row.completed_on} · Completed
              </Text>
            ))
          )}
        </View>

        {missedDates.length > 0 ? (
          <View style={{ gap: theme.spacing.sm }}>
            <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>NOT COMPLETED</Text>
            {missedDates.slice(0, 7).map((date) => (
              <Text key={date} style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
                {date} · Not completed
              </Text>
            ))}
          </View>
        ) : null}

        <Button
          label="Reschedule"
          onPress={() =>
            openTarget({
              itemType: 'habit',
              sourceType: 'habit',
              sourceId: habit.id,
              dateKey: todayKey,
              title: habit.title,
              scheduledTime: null,
              durationMinutes: null,
              startAt: null,
              endAt: null,
              allDay: true,
              habitId: habit.id,
              linkedGoalTitle: goal?.title,
              linkedProjectTitle: project?.title,
            })
          }
        />

        <Button
          label="Edit habit"
          variant="outline"
          onPress={() => router.push(`/habit/edit/${habit.id}`)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
