import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { AIPlanningCard } from '@/components/CreateTask/AIPlanningCard';
import { CreateTaskButton } from '@/components/CreateTask/CreateTaskButton';
import { CreateTaskHeader } from '@/components/CreateTask/CreateTaskHeader';
import {
  DatePickerSheet,
  DurationPickerSheet,
  LocationPickerSheet,
  NotesSheet,
  ProjectPickerSheet,
  ReminderPickerSheet,
  TagsPickerSheet,
  TimePickerSheet,
} from '@/components/CreateTask/CreateTaskSheets';
import { getPriorityLabel, PrioritySelector } from '@/components/CreateTask/PrioritySelector';
import { ProjectPicker } from '@/components/CreateTask/ProjectPicker';
import { ReminderSection } from '@/components/CreateTask/ReminderSection';
import { TaskDetailDivider, TaskDetailRow, TaskDetailsCard } from '@/components/CreateTask/TaskDetailRow';
import { TaskTitleField } from '@/components/CreateTask/TaskTitleField';
import { TaskTypeSelector } from '@/components/CreateTask/TaskTypeSelector';
import { TaskCategoryPicker } from '@/components/TaskIcon';
import { useProjects } from '@/hooks/queries';
import { useCreateTask } from '@/hooks/queries/useTasks';
import {
  formatDateLabel,
  formatDurationLabel,
  formatTimeDisplay,
  mapPriorityToDb,
} from '@/lib/createTaskOptions';
import { inferTaskCategory, resolveTaskIconFields, type TaskCategory } from '@/lib/taskIconMap';
import { useTheme } from '@/styles/createTheme';
import { DEFAULT_CREATE_TASK_FORM, type CreateTaskFormState } from '@/types/createTask';

type ActiveSheet =
  | 'date'
  | 'time'
  | 'duration'
  | 'location'
  | 'priority'
  | 'tags'
  | 'notes'
  | 'project'
  | 'reminder'
  | null;

function buildDescription(form: CreateTaskFormState): string | null {
  const parts: string[] = [];
  if (form.notes.trim()) parts.push(form.notes.trim());
  if (form.location) parts.push(`Location: ${form.location}`);
  if (form.tags.length > 0) parts.push(`Tags: ${form.tags.join(', ')}`);
  if (form.reminderEnabled && form.reminderOption) {
    parts.push(`Reminder: ${form.reminderOption}`);
  }
  if (form.aiPlanningEnabled && !form.scheduledFor) {
    parts.push('AI scheduling: enabled');
  }
  return parts.length > 0 ? parts.join('\n\n') : null;
}

export default function CreateTaskScreen() {
  const theme = useTheme();
  const router = useRouter();
  const createTask = useCreateTask();
  const { data: projects = [] } = useProjects();

  const [form, setForm] = useState<CreateTaskFormState>(DEFAULT_CREATE_TASK_FORM);
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [category, setCategory] = useState<TaskCategory | null>(null);
  const [categoryManuallySet, setCategoryManuallySet] = useState(false);

  const canSave = form.title.trim().length > 0;
  const selectedProject = useMemo(
    () => projects.find((project) => project.id === form.projectId) ?? null,
    [projects, form.projectId],
  );
  const resolvedCategory =
    category ?? inferTaskCategory({ title: form.title, projectTitle: selectedProject?.title ?? null });

  const patchForm = (patch: Partial<CreateTaskFormState>) => {
    setForm((current) => ({ ...current, ...patch }));
  };

  const handleCreate = async () => {
    const title = form.title.trim();
    if (!title) return;

    const hasSchedule = Boolean(form.scheduledFor);
    const iconFields = resolveTaskIconFields({
      title,
      category: categoryManuallySet ? category : null,
      projectTitle: selectedProject?.title ?? null,
    });

    const task = await createTask.mutateAsync({
      title,
      description: buildDescription(form),
      status: hasSchedule ? 'scheduled' : 'inbox',
      priority: mapPriorityToDb(form.priority),
      project_id: form.taskType === 'project' ? form.projectId : null,
      goal_id: selectedProject?.goal_id ?? null,
      scheduled_for: form.scheduledFor,
      scheduled_time: form.scheduledTime ? `${form.scheduledTime}:00` : null,
      estimated_minutes: form.estimatedMinutes,
      category: iconFields.category,
      icon_key: iconFields.iconKey,
      icon_color: iconFields.iconColor,
      sort_order: 0,
    });

    router.replace(`/task/${task.id}`);
  };

  const priorityLabel = getPriorityLabel(form.priority);
  const tagsLabel = form.tags.length > 0 ? form.tags.join(', ') : null;
  const notesPreview = form.notes.trim() ? (form.notes.trim().length > 24 ? `${form.notes.trim().slice(0, 24)}…` : form.notes.trim()) : null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <CreateTaskHeader
          canSave={canSave}
          saving={createTask.isPending}
          onClose={() => router.back()}
          onSave={() => void handleCreate()}
        />

        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: theme.spacing.lg,
            paddingTop: theme.spacing.lg,
            paddingBottom: theme.spacing.md,
            gap: theme.spacing.xl,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TaskTypeSelector
            value={form.taskType}
            onChange={(taskType) => {
              patchForm({
                taskType,
                projectId: taskType === 'standalone' ? null : form.projectId,
              });
            }}
          />

          <TaskTitleField
            value={form.title}
            onChange={(title) => {
              patchForm({ title });
              if (!categoryManuallySet) setCategory(null);
            }}
            projectTitle={selectedProject?.title ?? null}
            category={resolvedCategory}
          />

          {form.title.trim() ? (
            <TaskCategoryPicker
              selectedCategory={resolvedCategory}
              title={form.title}
              projectTitle={selectedProject?.title ?? null}
              onSelect={(nextCategory) => {
                setCategory(nextCategory);
                setCategoryManuallySet(true);
              }}
            />
          ) : null}

          {form.taskType === 'project' ? (
            <ProjectPicker projectName={selectedProject?.title ?? null} onPress={() => setActiveSheet('project')} />
          ) : null}

          <TaskDetailsCard>
            <TaskDetailRow
              icon="calendar-outline"
              iconBackground={theme.colors.primaryMuted}
              iconColor={theme.colors.primary}
              title="Date"
              subtitle="When is this task due?"
              value={formatDateLabel(form.scheduledFor)}
              onPress={() => setActiveSheet('date')}
            />
            <TaskDetailDivider />
            <TaskDetailRow
              icon="time-outline"
              iconBackground={theme.colors.categoryEvent}
              iconColor={theme.colors.categoryEventText}
              title="Time"
              subtitle="What time should I do this?"
              value={formatTimeDisplay(form.scheduledTime)}
              disabled={!form.scheduledFor}
              onPress={form.scheduledFor ? () => setActiveSheet('time') : undefined}
            />
            <TaskDetailDivider />
            <TaskDetailRow
              icon="timer-outline"
              iconBackground={theme.colors.accentRose}
              iconColor={theme.colors.categoryLearningText}
              title="Estimated Duration"
              subtitle="How long will this take?"
              value={formatDurationLabel(form.estimatedMinutes)}
              onPress={() => setActiveSheet('duration')}
            />
            <TaskDetailDivider />
            <TaskDetailRow
              icon="location-outline"
              iconBackground={theme.colors.categoryFocus}
              iconColor={theme.colors.categoryFocusText}
              title="Location"
              subtitle="Where will this happen?"
              value={form.location}
              onPress={() => setActiveSheet('location')}
            />
            <TaskDetailDivider />
            <TaskDetailRow
              icon="flag-outline"
              iconBackground={theme.colors.categoryAdmin}
              iconColor={theme.colors.categoryAdminText}
              title="Priority"
              subtitle="How important is this?"
              value={priorityLabel}
              onPress={() => setActiveSheet('priority')}
            />
            <TaskDetailDivider />
            <TaskDetailRow
              icon="pricetag-outline"
              iconBackground={theme.colors.accentSky}
              iconColor={theme.colors.categoryEventText}
              title="Tags"
              subtitle="Organize this task"
              value={tagsLabel}
              onPress={() => setActiveSheet('tags')}
            />
            <TaskDetailDivider />
            <TaskDetailRow
              icon="document-text-outline"
              iconBackground={theme.colors.accentLavender}
              iconColor={theme.colors.categoryContentText}
              title="Notes"
              subtitle="Add any extra details"
              value={notesPreview}
              onPress={() => setActiveSheet('notes')}
            />
          </TaskDetailsCard>

          <ReminderSection
            enabled={form.reminderEnabled}
            option={form.reminderOption}
            onToggle={(reminderEnabled) =>
              patchForm({
                reminderEnabled,
                reminderOption: reminderEnabled ? form.reminderOption ?? 'at_due_time' : null,
              })
            }
            onPressOptions={() => setActiveSheet('reminder')}
          />

          <AIPlanningCard
            enabled={form.aiPlanningEnabled}
            onToggle={(aiPlanningEnabled) => patchForm({ aiPlanningEnabled })}
          />
        </ScrollView>

        <View style={{ paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.lg, paddingTop: theme.spacing.sm }}>
          <CreateTaskButton loading={createTask.isPending} disabled={!canSave} onPress={() => void handleCreate()} />
        </View>
      </KeyboardAvoidingView>

      <DatePickerSheet
        visible={activeSheet === 'date'}
        value={form.scheduledFor}
        onSelect={(scheduledFor) =>
          patchForm({
            scheduledFor,
            scheduledTime: scheduledFor ? form.scheduledTime : null,
          })
        }
        onClose={() => setActiveSheet(null)}
      />
      <TimePickerSheet
        visible={activeSheet === 'time'}
        value={form.scheduledTime}
        hasDate={Boolean(form.scheduledFor)}
        onSelect={(scheduledTime) => patchForm({ scheduledTime })}
        onClose={() => setActiveSheet(null)}
      />
      <DurationPickerSheet
        visible={activeSheet === 'duration'}
        value={form.estimatedMinutes}
        onSelect={(estimatedMinutes) => patchForm({ estimatedMinutes })}
        onClose={() => setActiveSheet(null)}
      />
      <LocationPickerSheet
        visible={activeSheet === 'location'}
        value={form.location}
        onSelect={(location) => patchForm({ location })}
        onClose={() => setActiveSheet(null)}
      />
      <PrioritySelector
        visible={activeSheet === 'priority'}
        value={form.priority}
        onChange={(priority) => patchForm({ priority })}
        onClose={() => setActiveSheet(null)}
      />
      <TagsPickerSheet
        visible={activeSheet === 'tags'}
        value={form.tags}
        onChange={(tags) => patchForm({ tags })}
        onClose={() => setActiveSheet(null)}
      />
      <NotesSheet
        visible={activeSheet === 'notes'}
        value={form.notes}
        onChange={(notes) => patchForm({ notes })}
        onClose={() => setActiveSheet(null)}
      />
      <ProjectPickerSheet
        visible={activeSheet === 'project'}
        projects={projects}
        value={form.projectId}
        onSelect={(projectId) => patchForm({ projectId })}
        onClose={() => setActiveSheet(null)}
      />
      <ReminderPickerSheet
        visible={activeSheet === 'reminder'}
        value={form.reminderOption}
        onSelect={(reminderOption) => patchForm({ reminderOption })}
        onClose={() => setActiveSheet(null)}
      />
    </SafeAreaView>
  );
}
