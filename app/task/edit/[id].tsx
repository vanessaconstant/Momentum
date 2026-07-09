import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { TaskCategoryPicker } from '@/components/TaskIcon';
import { useGoals, useProjects } from '@/hooks/queries';
import { useTask, useUpdateTask } from '@/hooks/queries/useTasks';
import {
  inferTaskCategory,
  isTaskCategory,
  resolveTaskIconFields,
  type TaskCategory,
} from '@/lib/taskIconMap';
import { useTheme } from '@/styles/createTheme';

const PRIORITIES = [
  { value: 'low' as const, label: 'Low' },
  { value: 'medium' as const, label: 'Medium' },
  { value: 'high' as const, label: 'High' },
];

export default function EditTaskScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const taskId = typeof id === 'string' ? id : undefined;

  const { data: task, isLoading } = useTask(taskId);
  const updateTask = useUpdateTask();
  const { data: goals = [] } = useGoals();
  const { data: projects = [] } = useProjects();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [scheduledFor, setScheduledFor] = useState('');
  const [goalId, setGoalId] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [category, setCategory] = useState<TaskCategory | null>(null);
  const [categoryManuallySet, setCategoryManuallySet] = useState(false);

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === projectId) ?? null,
    [projects, projectId],
  );

  const resolvedCategory = useMemo(() => {
    if (categoryManuallySet && category) return category;
    if (category && isTaskCategory(category)) return category;
    return inferTaskCategory({ title, projectTitle: selectedProject?.title ?? null });
  }, [category, categoryManuallySet, selectedProject?.title, title]);

  useEffect(() => {
    if (!task) return;
    setTitle(task.title);
    setDescription(task.description ?? '');
    setPriority(task.priority);
    setScheduledFor(task.scheduled_for ?? '');
    setGoalId(task.goal_id);
    setProjectId(task.project_id);
    setCategory(isTaskCategory(task.category) ? task.category : null);
    setCategoryManuallySet(Boolean(task.category && isTaskCategory(task.category)));
  }, [task]);

  const handleSave = async () => {
    const trimmed = title.trim();
    if (!trimmed || !taskId) return;

    const iconFields = resolveTaskIconFields({
      title: trimmed,
      category: categoryManuallySet ? resolvedCategory : null,
      projectTitle: selectedProject?.title ?? null,
    });

    await updateTask.mutateAsync({
      id: taskId,
      input: {
        title: trimmed,
        description: description.trim() || null,
        priority,
        scheduled_for: scheduledFor.trim() || null,
        goal_id: goalId,
        project_id: projectId,
        category: iconFields.category,
        icon_key: iconFields.iconKey,
        icon_color: iconFields.iconColor,
      },
    });

    router.back();
  };

  if (!taskId || isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={theme.colors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (!task) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>Task not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const filteredProjects = goalId ? projects.filter((project) => project.goal_id === goalId) : projects;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, gap: theme.spacing.lg, paddingBottom: 120 }}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons color={theme.colors.textPrimary} name="arrow-back" size={24} />
        </Pressable>

        <Text style={{ ...theme.typography.h1, color: theme.colors.textPrimary }}>Edit task</Text>

        <Field label="Title">
          <TextInput
            value={title}
            onChangeText={(nextTitle) => {
              setTitle(nextTitle);
              if (!categoryManuallySet) setCategory(null);
            }}
            placeholder="Task title"
            placeholderTextColor={theme.colors.textMuted}
            style={inputStyle(theme)}
          />
        </Field>

        <TaskCategoryPicker
          selectedCategory={resolvedCategory}
          title={title}
          projectTitle={selectedProject?.title ?? null}
          onSelect={(nextCategory) => {
            setCategory(nextCategory);
            setCategoryManuallySet(true);
          }}
        />

        <Field label="Notes">
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Optional notes"
            placeholderTextColor={theme.colors.textMuted}
            multiline
            style={[inputStyle(theme), { minHeight: 96, textAlignVertical: 'top' }]}
          />
        </Field>

        <Field label="Due date">
          <TextInput
            value={scheduledFor}
            onChangeText={setScheduledFor}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={theme.colors.textMuted}
            autoCapitalize="none"
            style={inputStyle(theme)}
          />
        </Field>

        <Field label="Priority">
          <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
            {PRIORITIES.map((option) => {
              const selected = priority === option.value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => setPriority(option.value)}
                  style={{
                    flex: 1,
                    paddingVertical: theme.spacing.sm,
                    borderRadius: theme.radii.lg,
                    alignItems: 'center',
                    backgroundColor: selected ? theme.colors.primaryMuted : theme.colors.surface,
                    borderWidth: 1,
                    borderColor: selected ? theme.colors.primary : theme.colors.border,
                  }}
                >
                  <Text style={{ ...theme.typography.bodySmall, color: selected ? theme.colors.primary : theme.colors.textPrimary }}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Field>

        <Field label="Goal">
          <View style={{ gap: theme.spacing.xs }}>
            <Chip label="None" selected={!goalId} onPress={() => { setGoalId(null); setProjectId(null); }} />
            {goals.map((goal) => (
              <Chip
                key={goal.id}
                label={goal.title}
                selected={goalId === goal.id}
                onPress={() => {
                  setGoalId(goal.id);
                  if (projectId) {
                    const project = projects.find((entry) => entry.id === projectId);
                    if (project?.goal_id !== goal.id) setProjectId(null);
                  }
                }}
              />
            ))}
          </View>
        </Field>

        {filteredProjects.length > 0 ? (
          <Field label="Project">
            <View style={{ gap: theme.spacing.xs }}>
              <Chip label="None" selected={!projectId} onPress={() => setProjectId(null)} />
              {filteredProjects.map((project) => (
                <Chip
                  key={project.id}
                  label={project.title}
                  selected={projectId === project.id}
                  onPress={() => setProjectId(project.id)}
                />
              ))}
            </View>
          </Field>
        ) : null}

        <Button label="Save changes" onPress={() => void handleSave()} loading={updateTask.isPending} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.spacing.sm }}>
      <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>{label.toUpperCase()}</Text>
      {children}
    </View>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.sm,
        borderRadius: theme.radii.lg,
        backgroundColor: selected ? theme.colors.primaryMuted : theme.colors.surface,
        borderWidth: 1,
        borderColor: selected ? theme.colors.primary : theme.colors.border,
      }}
    >
      <Text style={{ ...theme.typography.body, color: selected ? theme.colors.primary : theme.colors.textPrimary }}>{label}</Text>
    </Pressable>
  );
}

function inputStyle(theme: ReturnType<typeof useTheme>) {
  return {
    padding: theme.spacing.md,
    borderRadius: theme.radii.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    color: theme.colors.textPrimary,
    ...theme.typography.body,
  };
}
