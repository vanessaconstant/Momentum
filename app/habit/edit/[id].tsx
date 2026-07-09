import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { useGoals, useProjects } from '@/hooks/queries';
import { useHabit, useUpdateHabit } from '@/hooks/queries/useHabits';
import { useTheme } from '@/styles/createTheme';

const FREQUENCIES = [
  { value: 'daily' as const, label: 'Daily' },
  { value: 'weekly' as const, label: 'Weekly' },
  { value: 'custom' as const, label: 'Custom' },
];

export default function EditHabitScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const habitId = typeof id === 'string' ? id : undefined;

  const { data: habit, isLoading } = useHabit(habitId);
  const updateHabit = useUpdateHabit();
  const { data: goals = [] } = useGoals();
  const { data: projects = [] } = useProjects();

  const [title, setTitle] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'custom'>('daily');
  const [goalId, setGoalId] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);

  useEffect(() => {
    if (!habit) return;
    setTitle(habit.title);
    setFrequency(habit.frequency);
    setGoalId(habit.goal_id);
    setProjectId(habit.project_id);
  }, [habit]);

  const handleSave = async () => {
    const trimmed = title.trim();
    if (!trimmed || !habitId) return;

    await updateHabit.mutateAsync({
      id: habitId,
      input: {
        title: trimmed,
        frequency,
        frequency_config:
          frequency === 'custom' ? { days_of_week: [1, 2, 3, 4, 5] } : null,
        goal_id: goalId,
        project_id: projectId,
      },
    });

    router.back();
  };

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
      <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, gap: theme.spacing.lg }}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons color={theme.colors.textPrimary} name="arrow-back" size={24} />
        </Pressable>

        <Text style={{ ...theme.typography.h1, color: theme.colors.textPrimary }}>Edit habit</Text>

        <View style={{ gap: theme.spacing.sm }}>
          <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>TITLE</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Habit title"
            placeholderTextColor={theme.colors.textMuted}
            style={{
              padding: theme.spacing.md,
              borderRadius: theme.radii.lg,
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
              color: theme.colors.textPrimary,
            }}
          />
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>FREQUENCY</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            {FREQUENCIES.map((option) => {
              const selected = frequency === option.value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => setFrequency(option.value)}
                  style={{
                    paddingHorizontal: theme.spacing.md,
                    paddingVertical: theme.spacing.sm,
                    borderRadius: theme.radii.full,
                    backgroundColor: selected ? theme.colors.primary : theme.colors.surface,
                    borderWidth: 1,
                    borderColor: selected ? theme.colors.primary : theme.colors.border,
                  }}
                >
                  <Text
                    style={{
                      ...theme.typography.bodySmall,
                      color: selected ? theme.colors.textOnPrimary : theme.colors.textPrimary,
                    }}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>
            LINK FOR MOMENTUM (OPTIONAL)
          </Text>
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
            Linking affects momentum only — not goal progress.
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            <Pressable
              onPress={() => setGoalId(null)}
              style={{
                paddingHorizontal: theme.spacing.md,
                paddingVertical: theme.spacing.sm,
                borderRadius: theme.radii.full,
                backgroundColor: goalId === null ? theme.colors.primaryMuted : theme.colors.surface,
                borderWidth: 1,
                borderColor: theme.colors.border,
              }}
            >
              <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textPrimary }}>None</Text>
            </Pressable>
            {goals.map((goal) => (
              <Pressable
                key={goal.id}
                onPress={() => setGoalId(goal.id)}
                style={{
                  paddingHorizontal: theme.spacing.md,
                  paddingVertical: theme.spacing.sm,
                  borderRadius: theme.radii.full,
                  backgroundColor: goalId === goal.id ? theme.colors.primary : theme.colors.surface,
                  borderWidth: 1,
                  borderColor: goalId === goal.id ? theme.colors.primary : theme.colors.border,
                }}
              >
                <Text
                  style={{
                    ...theme.typography.bodySmall,
                    color: goalId === goal.id ? theme.colors.textOnPrimary : theme.colors.textPrimary,
                  }}
                >
                  {goal.title}
                </Text>
              </Pressable>
            ))}
          </View>
          {projects.length > 0 ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
              {projects.map((project) => (
                <Pressable
                  key={project.id}
                  onPress={() => setProjectId(project.id)}
                  style={{
                    paddingHorizontal: theme.spacing.md,
                    paddingVertical: theme.spacing.sm,
                    borderRadius: theme.radii.full,
                    backgroundColor: projectId === project.id ? theme.colors.primary : theme.colors.surface,
                    borderWidth: 1,
                    borderColor: projectId === project.id ? theme.colors.primary : theme.colors.border,
                  }}
                >
                  <Text
                    style={{
                      ...theme.typography.bodySmall,
                      color: projectId === project.id ? theme.colors.textOnPrimary : theme.colors.textPrimary,
                    }}
                  >
                    {project.title}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>

        <Button label="Save changes" onPress={() => void handleSave()} disabled={!title.trim() || updateHabit.isPending} />
      </ScrollView>
    </SafeAreaView>
  );
}
