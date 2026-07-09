import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
import { PrioritySelector } from '@/components/CreateTask/PrioritySelector';
import {
  ActivitySection,
  AttachmentSection,
  BottomActionBar,
  DetailCard,
  DetailDivider,
  IconPickerSheet,
  NotesPreviewRow,
  ProjectCard,
  ReminderRepeatCard,
  RepeatPickerSheet,
  SectionLabel,
  SimpleDetailRow,
  StatusPickerSheet,
  SubtaskSection,
  TagPills,
  TaskDetailHeader,
  TaskHero,
  showTaskOverflowMenu,
  AIPlanningDetailCard,
} from '@/components/TaskDetail';
import { useProjects } from '@/hooks/queries';
import { useCreateTask, useDeleteTask, useTask, useUpdateTask } from '@/hooks/queries/useTasks';
import { queryKeys } from '@/lib/queryKeys';
import {
  formatDurationLabel,
  mapPriorityToDb,
} from '@/lib/createTaskOptions';
import {
  formatPriorityQuickLabel,
  formatTaskDateTimeLabel,
  TASK_STATUS_LABELS,
} from '@/lib/taskDetailPresentation';
import { formToUpdateInput, inferFormCategory, taskToFormState, buildTaskDescription } from '@/lib/taskFormState';
import { buildTaskIconInput } from '@/lib/taskIconMap';
import { listFileAssetsForTask } from '@/services/files.service';
import { useTheme } from '@/styles/createTheme';
import type { Task } from '@/types/entities';
import type { TaskDetailFormState, TaskDetailSheet } from '@/types/taskDetail';

export default function TaskDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const taskId = typeof id === 'string' ? id : undefined;

  const { data: task, isLoading } = useTask(taskId);
  const { data: projects = [] } = useProjects();
  const updateTask = useUpdateTask();
  const createTask = useCreateTask();
  const deleteTask = useDeleteTask();

  const [form, setForm] = useState<TaskDetailFormState | null>(null);
  const [status, setStatus] = useState<Task['status']>('scheduled');
  const [activeSheet, setActiveSheet] = useState<TaskDetailSheet>(null);

  const { data: attachments = [] } = useQuery({
    queryKey: [...queryKeys.fileAssets.all, 'task', taskId] as const,
    queryFn: () => listFileAssetsForTask(taskId!),
    enabled: Boolean(taskId),
  });

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === form?.projectId) ?? null,
    [form?.projectId, projects],
  );

  const resolvedCategory = useMemo(() => {
    if (!form) return 'general' as const;
    return inferFormCategory(form, selectedProject?.title);
  }, [form, selectedProject?.title]);

  useEffect(() => {
    if (!task) return;
    setForm(taskToFormState(task, selectedProject?.title));
    setStatus(task.status);
  }, [task, selectedProject?.title]);

  const patchForm = useCallback((patch: Partial<TaskDetailFormState>) => {
    setForm((current) => (current ? { ...current, ...patch } : current));
  }, []);

  const persistForm = useCallback(
    async (nextForm: TaskDetailFormState, nextStatus = status) => {
      if (!taskId) return;
      const goalId = selectedProject?.goal_id ?? task?.goal_id ?? null;
      const input = formToUpdateInput(nextForm, selectedProject?.title, { status: nextStatus });
      input.goal_id = goalId;
      await updateTask.mutateAsync({ id: taskId, input });
    },
    [selectedProject?.goal_id, selectedProject?.title, status, task?.goal_id, taskId, updateTask],
  );

  const saveAndPatch = useCallback(
    async (patch: Partial<TaskDetailFormState>, nextStatus?: Task['status']) => {
      if (!form) return;
      const nextForm = { ...form, ...patch };
      setForm(nextForm);
      if (nextStatus) setStatus(nextStatus);
      await persistForm(nextForm, nextStatus ?? status);
    },
    [form, persistForm, status],
  );

  const handleSave = async () => {
    if (!form || !taskId) return;
    await persistForm(form, status);
    router.back();
  };

  const handleToggleComplete = async () => {
    if (!form) return;
    const completing = status !== 'completed';
    const nextStatus: Task['status'] = completing ? 'completed' : 'scheduled';
    await saveAndPatch({}, nextStatus);
  };

  const handleDelete = () => {
    if (!taskId || !form) return;
    Alert.alert('Delete this task?', `"${form.title}" will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void deleteTask.mutateAsync(taskId).then(() => router.back());
        },
      },
    ]);
  };

  const handleOverflow = () => {
    if (!form || !task) return;
    showTaskOverflowMenu({
      onDuplicate: () => {
        void createTask
          .mutateAsync({
            title: `${form.title} (copy)`,
            description: buildTaskDescription(form),
            status: form.scheduledFor ? 'scheduled' : 'inbox',
            priority: mapPriorityToDb(form.priority),
            project_id: form.projectId,
            goal_id: selectedProject?.goal_id ?? task.goal_id,
            scheduled_for: form.scheduledFor,
            scheduled_time: form.scheduledTime ? `${form.scheduledTime}:00` : null,
            estimated_minutes: form.estimatedMinutes,
            sort_order: 0,
          })
          .then((created) => router.replace(`/task/${created.id}`));
      },
      onMove: () => setActiveSheet('project'),
      onConvert: () => Alert.alert('Coming soon', 'Convert to project will be available in a future update.'),
      onArchive: () => void saveAndPatch({}, 'backlog'),
      onDelete: handleDelete,
    });
  };

  if (!taskId || isLoading || !form || !task) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={theme.colors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  const taskIconInput = buildTaskIconInput(
    {
      title: form.title,
      category: resolvedCategory,
      icon_key: task.icon_key,
      icon_color: task.icon_color,
    },
    selectedProject?.title,
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top']}>
      <TaskDetailHeader
        title="Task"
        saving={updateTask.isPending}
        onBack={() => router.back()}
        onSave={() => void handleSave()}
        onOverflow={handleOverflow}
      />

      <ScrollView
        contentContainerStyle={{
          gap: theme.spacing.lg,
          paddingBottom: 140,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <TaskHero
          title={form.title}
          notes={form.notes}
          taskIcon={taskIconInput}
          onTitleChange={(title) => patchForm({ title })}
          onIconPress={() => setActiveSheet('icon')}
        />

        <ProjectCard projectName={selectedProject?.title ?? null} onPress={() => setActiveSheet('project')} />

        <DetailCard>
          <SimpleDetailRow
            icon="calendar-outline"
            iconBackground={theme.colors.categoryEvent}
            iconColor={theme.colors.categoryEventText}
            title="Date & Time"
            value={formatTaskDateTimeLabel(form)}
            onPress={() => setActiveSheet('date')}
          />
          <DetailDivider />
          <SimpleDetailRow
            icon="timer-outline"
            iconBackground={theme.colors.accentMint}
            iconColor={theme.colors.categoryFocusText}
            title="Estimated Duration"
            value={formatDurationLabel(form.estimatedMinutes) ?? 'Not set'}
            onPress={() => setActiveSheet('duration')}
          />
          <DetailDivider />
          <SimpleDetailRow
            icon="location-outline"
            iconBackground={theme.colors.categoryFocus}
            iconColor={theme.colors.categoryFocusText}
            title="Location"
            value={form.location ?? 'Not set'}
            onPress={() => setActiveSheet('location')}
          />
          <DetailDivider />
          <SimpleDetailRow
            icon="flag-outline"
            iconBackground={theme.colors.categoryAdmin}
            iconColor={theme.colors.categoryAdminText}
            title="Priority"
            value={formatPriorityQuickLabel(form.priority)}
            onPress={() => setActiveSheet('priority')}
          />
          <DetailDivider />
          <SimpleDetailRow
            icon="ellipse-outline"
            iconBackground={theme.colors.primaryMuted}
            iconColor={theme.colors.primary}
            title="Status"
            value={TASK_STATUS_LABELS[status]}
            onPress={() => setActiveSheet('status')}
          />
          <DetailDivider />
          <TagPills tags={form.tags} onPress={() => setActiveSheet('tags')} />
          <DetailDivider />
          <NotesPreviewRow notes={form.notes} onPress={() => setActiveSheet('notes')} />
        </DetailCard>

        <ReminderRepeatCard
          reminderEnabled={form.reminderEnabled}
          reminderOption={form.reminderOption}
          repeat={form.repeat}
          onReminderPress={() => setActiveSheet('reminder')}
          onRepeatPress={() => setActiveSheet('repeat')}
        />

        <AIPlanningDetailCard
          enabled={form.aiPlanningEnabled}
          onToggle={(aiPlanningEnabled) => void saveAndPatch({ aiPlanningEnabled })}
        />

        <SectionLabel>ATTACHMENTS</SectionLabel>
        <AttachmentSection
          attachments={attachments}
          onAdd={() => Alert.alert('Coming soon', 'File uploads will be available in a future update.')}
        />

        <SectionLabel>SUBTASKS</SectionLabel>
        <SubtaskSection
          subtasks={form.subtasks}
          onChange={(subtasks) => void saveAndPatch({ subtasks })}
        />

        <SectionLabel>ACTIVITY</SectionLabel>
        <ActivitySection task={task} />
      </ScrollView>

      <BottomActionBar
        isCompleted={status === 'completed'}
        saving={updateTask.isPending}
        onDelete={handleDelete}
        onToggleComplete={() => void handleToggleComplete()}
      />

      <DatePickerSheet
        visible={activeSheet === 'date'}
        value={form.scheduledFor}
        onSelect={(scheduledFor) => {
          void saveAndPatch({
            scheduledFor,
            scheduledTime: scheduledFor ? form.scheduledTime : null,
          });
        }}
        onClose={() => setActiveSheet(null)}
      />
      <TimePickerSheet
        visible={activeSheet === 'time'}
        value={form.scheduledTime}
        hasDate={Boolean(form.scheduledFor)}
        onSelect={(scheduledTime) => void saveAndPatch({ scheduledTime })}
        onClose={() => setActiveSheet(null)}
      />
      <DurationPickerSheet
        visible={activeSheet === 'duration'}
        value={form.estimatedMinutes}
        onSelect={(estimatedMinutes) => void saveAndPatch({ estimatedMinutes })}
        onClose={() => setActiveSheet(null)}
      />
      <LocationPickerSheet
        visible={activeSheet === 'location'}
        value={form.location}
        onSelect={(location) => void saveAndPatch({ location })}
        onClose={() => setActiveSheet(null)}
      />
      <PrioritySelector
        visible={activeSheet === 'priority'}
        value={form.priority}
        onChange={(priority) => void saveAndPatch({ priority })}
        onClose={() => setActiveSheet(null)}
      />
      <TagsPickerSheet
        visible={activeSheet === 'tags'}
        value={form.tags}
        onChange={(tags) => void saveAndPatch({ tags })}
        onClose={() => setActiveSheet(null)}
      />
      <NotesSheet
        visible={activeSheet === 'notes'}
        value={form.notes}
        onChange={(notes) => void saveAndPatch({ notes })}
        onClose={() => setActiveSheet(null)}
      />
      <ProjectPickerSheet
        visible={activeSheet === 'project'}
        projects={projects}
        value={form.projectId}
        onSelect={(projectId) => void saveAndPatch({ projectId, taskType: projectId ? 'project' : 'standalone' })}
        onClose={() => setActiveSheet(null)}
      />
      <ReminderPickerSheet
        visible={activeSheet === 'reminder'}
        value={form.reminderOption}
        onSelect={(reminderOption) =>
          void saveAndPatch({
            reminderOption,
            reminderEnabled: Boolean(reminderOption),
          })
        }
        onClose={() => setActiveSheet(null)}
      />
      <RepeatPickerSheet
        visible={activeSheet === 'repeat'}
        value={form.repeat}
        onChange={(repeat) => void saveAndPatch({ repeat })}
        onClose={() => setActiveSheet(null)}
      />
      <StatusPickerSheet
        visible={activeSheet === 'status'}
        value={status}
        onChange={(nextStatus) => void saveAndPatch({}, nextStatus)}
        onClose={() => setActiveSheet(null)}
      />
      <IconPickerSheet
        visible={activeSheet === 'icon'}
        title={form.title}
        projectTitle={selectedProject?.title}
        selectedCategory={resolvedCategory}
        onSelect={(category) =>
          void saveAndPatch({ category, categoryManuallySet: true })
        }
        onClose={() => setActiveSheet(null)}
      />
    </SafeAreaView>
  );
}
