import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { TaskCheckbox } from '@/components/TaskCheckbox';
import {
  useCreateRoutineStep,
  useDeleteRoutineStep,
  useRoutine,
  useRoutineSteps,
  useUpdateRoutineStep,
} from '@/hooks/queries/useRoutines';
import { useRoutineCompletions, useToggleRoutineStep } from '@/hooks/queries/useRoutineCompletions';
import { useOpenReschedule } from '@/hooks/useOpenReschedule';
import { startOfLocalDay } from '@/lib/dateUtils';
import { useTheme } from '@/styles/createTheme';

export default function RoutineDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const routineId = typeof id === 'string' ? id : undefined;
  const todayKey = startOfLocalDay().toISOString().slice(0, 10);

  const { data: routine, isLoading } = useRoutine(routineId);
  const { data: steps = [], isLoading: stepsLoading } = useRoutineSteps(routineId);
  const { data: completions = [] } = useRoutineCompletions(routineId, todayKey);
  const toggleStep = useToggleRoutineStep();
  const createStep = useCreateRoutineStep();
  const updateStep = useUpdateRoutineStep();
  const deleteStep = useDeleteRoutineStep();
  const { openTarget } = useOpenReschedule();

  const [newStepTitle, setNewStepTitle] = useState('');
  const [editingStepId, setEditingStepId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const completedStepIds = useMemo(
    () => new Set(completions.map((row) => row.routine_step_id)),
    [completions],
  );

  const completedCount = completedStepIds.size;

  if (!routineId || isLoading || stepsLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={theme.colors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (!routine) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>Routine not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleAddStep = async () => {
    const title = newStepTitle.trim();
    if (!title) return;
    await createStep.mutateAsync({
      routine_id: routineId,
      title,
      sort_order: steps.length,
    });
    setNewStepTitle('');
  };

  const handleSaveEdit = async (stepId: string) => {
    const title = editingTitle.trim();
    if (!title) return;
    await updateStep.mutateAsync({ id: stepId, input: { title } });
    setEditingStepId(null);
    setEditingTitle('');
  };

  const moveStep = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= steps.length) return;
    const current = steps[index];
    const swap = steps[targetIndex];
    await Promise.all([
      updateStep.mutateAsync({ id: current.id, input: { sort_order: targetIndex } }),
      updateStep.mutateAsync({ id: swap.id, input: { sort_order: index } }),
    ]);
  };

  const confirmDelete = (stepId: string, title: string) => {
    Alert.alert('Remove step', `Remove "${title}" from this routine?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => void deleteStep.mutateAsync(stepId),
      },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, gap: theme.spacing.lg, paddingBottom: 40 }}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons color={theme.colors.textPrimary} name="arrow-back" size={24} />
        </Pressable>

        <View style={{ gap: theme.spacing.xs }}>
          <Text style={{ ...theme.typography.h1, color: theme.colors.textPrimary }}>{routine.title}</Text>
          <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>
            {completedCount}/{steps.length} completed today
          </Text>
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          {steps.map((step, index) => {
            const isDone = completedStepIds.has(step.id);
            const isEditing = editingStepId === step.id;

            return (
              <View
                key={step.id}
                style={{
                  padding: theme.spacing.md,
                  borderRadius: theme.radii.lg,
                  backgroundColor: theme.colors.surface,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  gap: theme.spacing.sm,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
                  <TaskCheckbox
                    checked={isDone}
                    label=""
                    containerStyle={{ paddingVertical: 0 }}
                    onPress={() =>
                      void toggleStep.mutateAsync({
                        routineId: routineId!,
                        routineStepId: step.id,
                        completedOn: todayKey,
                      })
                    }
                  />
                  {isEditing ? (
                    <TextInput
                      value={editingTitle}
                      onChangeText={setEditingTitle}
                      style={{
                        flex: 1,
                        ...theme.typography.body,
                        color: theme.colors.textPrimary,
                        borderBottomWidth: 1,
                        borderBottomColor: theme.colors.border,
                        paddingVertical: theme.spacing.xs,
                      }}
                      autoFocus
                    />
                  ) : (
                    <Text style={{ ...theme.typography.body, color: theme.colors.textPrimary, flex: 1 }}>
                      {step.title}
                    </Text>
                  )}
                </View>
                <View style={{ flexDirection: 'row', gap: theme.spacing.md, paddingLeft: 34 }}>
                  {isEditing ? (
                    <Button label="Save" size="sm" onPress={() => void handleSaveEdit(step.id)} />
                  ) : (
                    <Pressable onPress={() => { setEditingStepId(step.id); setEditingTitle(step.title); }}>
                      <Text style={{ ...theme.typography.bodySmall, color: theme.colors.primary }}>Edit</Text>
                    </Pressable>
                  )}
                  <Pressable onPress={() => moveStep(index, -1)} disabled={index === 0}>
                    <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>Up</Text>
                  </Pressable>
                  <Pressable onPress={() => moveStep(index, 1)} disabled={index === steps.length - 1}>
                    <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>Down</Text>
                  </Pressable>
                  <Pressable onPress={() => confirmDelete(step.id, step.title)}>
                    <Text style={{ ...theme.typography.bodySmall, color: theme.colors.error }}>Delete</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>ADD STEP</Text>
          <TextInput
            value={newStepTitle}
            onChangeText={setNewStepTitle}
            placeholder="New step title"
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
          <Button label="Add step" onPress={() => void handleAddStep()} disabled={!newStepTitle.trim()} />
        </View>

        <Button
          label="Reschedule"
          variant="outline"
          onPress={() =>
            openTarget({
              itemType: 'routine',
              sourceType: 'calendar_event',
              sourceId: routineId!,
              dateKey: todayKey,
              title: routine.title,
              scheduledTime: null,
              durationMinutes: null,
              startAt: null,
              endAt: null,
              allDay: true,
              routineId: routineId!,
            })
          }
        />
      </ScrollView>
    </SafeAreaView>
  );
}
