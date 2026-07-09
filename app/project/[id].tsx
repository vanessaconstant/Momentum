import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge } from '@/components/Badge';
import { FloatingActionButton } from '@/components/FloatingActionButton';
import { ProgressBar } from '@/components/ProgressBar';
import { SegmentTabs } from '@/components/GoalListCard/GoalListCard';
import { TaskCheckbox } from '@/components/TaskCheckbox';
import { getCategoryColors } from '@/lib/categoryColors';
import {
  mockCoachHelpOptions,
  mockCoachMessages,
  mockCoachSuggestions,
  mockProject,
  mockProjectFiles,
  mockProjectMilestones,
  mockProjectNotes,
  mockProjectNotesSummary,
  mockProjectTasks,
  projectTabs,
  type ProjectTab,
} from '@/mocks/project';
import { useTheme } from '@/styles/createTheme';

export default function ProjectScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ProjectTab>('tasks');

  const project = mockProject;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top']}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: theme.spacing.lg, paddingVertical: theme.spacing.md, gap: theme.spacing.md }}>
        <Pressable hitSlop={8} onPress={() => router.back()}>
          <Ionicons color={theme.colors.textPrimary} name="arrow-back" size={24} />
        </Pressable>
        <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary, flex: 1 }} numberOfLines={1}>
          {project.title}
        </Text>
        <Pressable
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.xs,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.sm,
            borderRadius: theme.radii.full,
            backgroundColor: theme.colors.primaryMuted,
          }}
          onPress={() => setActiveTab('coach')}
        >
          <Text style={{ fontSize: 14 }}>✨</Text>
          <Text style={{ ...theme.typography.bodySmall, fontWeight: theme.fontWeight.semibold, color: theme.colors.primary }}>Coach</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false} stickyHeaderIndices={[1]}>
        <View style={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.lg, paddingBottom: theme.spacing.md }}>
          <View
            style={{
              padding: theme.spacing.lg,
              borderRadius: theme.radii.xl,
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
              gap: theme.spacing.md,
              ...theme.shadows.sm,
            }}
          >
            <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
              <View style={{ width: 48, height: 48, borderRadius: theme.radii.lg, backgroundColor: theme.colors.primaryMuted, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons color={theme.colors.primary} name="star" size={24} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>{project.title}</Text>
                <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>{project.description}</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>Overall Progress</Text>
              <Text style={{ ...theme.typography.label, color: theme.colors.primary }}>{project.progress}%</Text>
            </View>
            <ProgressBar progress={project.progress / 100} size="md" />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.success }} />
              <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>Momentum building</Text>
              <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>•</Text>
              <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
                {project.milestonesCompleted} of {project.milestonesTotal} milestones
              </Text>
            </View>
          </View>

          <CoachSuggestionCard onSelect={() => setActiveTab('coach')} />
        </View>

        <View style={{ backgroundColor: theme.colors.background, paddingBottom: theme.spacing.md }}>
          <SegmentTabs active={activeTab} tabs={projectTabs} onChange={setActiveTab} />
        </View>

        <View style={{ paddingTop: theme.spacing.md }}>
          {activeTab === 'tasks' && <TasksTab />}
          {activeTab === 'milestones' && <MilestonesTab />}
          {activeTab === 'timeline' && <TimelineTab />}
          {activeTab === 'notes' && <NotesTab />}
          {activeTab === 'files' && <FilesTab />}
          {activeTab === 'coach' && <CoachTab />}
        </View>
      </ScrollView>

      <View style={{ position: 'absolute', bottom: 24, right: 24 }}>
        <FloatingActionButton accessibilityLabel="Add task" icon="add" />
      </View>
    </SafeAreaView>
  );
}

function CoachSuggestionCard({ onSelect }: { onSelect: () => void }) {
  const theme = useTheme();

  return (
    <View
      style={{
        padding: theme.spacing.lg,
        borderRadius: theme.radii.xl,
        backgroundColor: theme.colors.primaryMuted,
        borderWidth: 1,
        borderColor: theme.colors.primaryLight,
        gap: theme.spacing.md,
      }}
    >
      <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
        Need help moving this forward?
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
        {mockCoachHelpOptions.map((option) => (
          <Pressable
            key={option}
            style={{
              paddingHorizontal: theme.spacing.md,
              paddingVertical: theme.spacing.sm,
              borderRadius: theme.radii.full,
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
            }}
            onPress={onSelect}
          >
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>{option}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function TasksTab() {
  const theme = useTheme();
  const groups = ['today', 'upcoming', 'later'] as const;
  const labels = { today: 'Today', upcoming: 'Upcoming', later: 'Later' };

  return (
    <View style={{ gap: theme.spacing.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: theme.spacing.lg, gap: theme.spacing.sm }}>
        <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>Tasks</Text>
        <Badge label="12" variant="primary" />
      </View>
      {groups.map((group) => {
        const tasks = mockProjectTasks.filter((t) => t.group === group);
        if (!tasks.length) return null;
        return (
          <View key={group} style={{ gap: theme.spacing.sm }}>
            <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary, paddingHorizontal: theme.spacing.lg }}>
              {labels[group].toUpperCase()}
            </Text>
            {tasks.map((task) => {
              const cat = getCategoryColors(theme, task.category);
              return (
                <View
                  key={task.id}
                  style={{
                    marginHorizontal: theme.spacing.lg,
                    padding: theme.spacing.md,
                    borderRadius: theme.radii.lg,
                    backgroundColor: theme.colors.surface,
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                    borderLeftWidth: 3,
                    borderLeftColor: cat.border,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: theme.spacing.md,
                  }}
                >
                  <TaskCheckbox checked={task.completed} label="" containerStyle={{ paddingVertical: 0 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.medium, color: theme.colors.textPrimary, textDecorationLine: task.completed ? 'line-through' : 'none' }}>
                      {task.title}
                    </Text>
                    <Text style={{ ...theme.typography.bodySmall, color: cat.text }}>{task.subtitle}</Text>
                  </View>
                  <Text style={{ ...theme.typography.caption, fontSize: 10, textTransform: 'none', color: theme.colors.textMuted }}>{task.duration}</Text>
                </View>
              );
            })}
          </View>
        );
      })}
    </View>
  );
}

function MilestonesTab() {
  const theme = useTheme();
  return (
    <View style={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.md }}>
      {mockProjectMilestones.map((ms) => {
        const remaining = ms.current && ms.target ? ms.target - ms.current : null;
        return (
          <View
            key={ms.id}
            style={{
              padding: theme.spacing.lg,
              borderRadius: theme.radii.lg,
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: ms.current && !ms.completed ? theme.colors.primaryLight : theme.colors.border,
              gap: theme.spacing.sm,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
              <Ionicons color={ms.completed ? theme.colors.success : theme.colors.textMuted} name={ms.completed ? 'checkmark-circle' : 'ellipse-outline'} size={24} />
              <View style={{ flex: 1 }}>
                <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.medium, color: theme.colors.textPrimary }}>{ms.title}</Text>
                <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>{ms.date}</Text>
              </View>
              {ms.progress ? <Text style={{ ...theme.typography.label, color: theme.colors.primary }}>{ms.progress}%</Text> : null}
            </View>
            {ms.current && ms.target ? (
              <View style={{ marginLeft: 36, gap: theme.spacing.xxs }}>
                <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
                  {ms.current.toLocaleString()} → {ms.target.toLocaleString()} {ms.unit}
                </Text>
                {remaining ? (
                  <Text style={{ ...theme.typography.label, color: theme.colors.primary }}>
                    {remaining.toLocaleString()} remaining
                  </Text>
                ) : null}
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

function TimelineTab() {
  const theme = useTheme();
  const hours = [8, 9, 10, 11, 12, 14, 16];
  return (
    <View style={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.md }}>
      {hours.map((h) => (
        <View key={h} style={{ flexDirection: 'row', gap: theme.spacing.md }}>
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted, width: 56 }}>{h > 12 ? `${h - 12} PM` : `${h} AM`}</Text>
          <View style={{ flex: 1, minHeight: 48, borderRadius: theme.radii.lg, backgroundColor: h === 9 ? theme.colors.categoryContent : theme.colors.backgroundSecondary, padding: theme.spacing.sm }}>
            {h === 9 ? <Text style={{ ...theme.typography.bodySmall, color: theme.colors.categoryContentText }}>Write actor profiles</Text> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

function NotesTab() {
  const theme = useTheme();
  const pinned = mockProjectNotes.filter((n) => n.pinned);
  const rest = mockProjectNotes.filter((n) => !n.pinned);
  return (
    <View style={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.lg }}>
      <View
        style={{
          padding: theme.spacing.lg,
          borderRadius: theme.radii.xl,
          backgroundColor: theme.colors.primaryMuted,
          borderWidth: 1,
          borderColor: theme.colors.primaryLight,
          gap: theme.spacing.sm,
        }}
      >
        <Text style={{ ...theme.typography.label, color: theme.colors.primary }}>✨ PROJECT SUMMARY</Text>
        <Text style={{ ...theme.typography.body, color: theme.colors.textPrimary }}>{mockProjectNotesSummary}</Text>
      </View>
      <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>PINNED</Text>
      {pinned.map((n) => <NoteCard key={n.id} note={n} />)}
      <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>ALL NOTES</Text>
      {rest.map((n) => <NoteCard key={n.id} note={n} />)}
    </View>
  );
}

function NoteCard({ note }: { note: typeof mockProjectNotes[0] }) {
  const theme = useTheme();
  return (
    <View style={{ padding: theme.spacing.lg, borderRadius: theme.radii.lg, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, gap: theme.spacing.xs }}>
      <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>{note.title}</Text>
      <Text numberOfLines={2} style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>{note.preview}</Text>
      <Text style={{ ...theme.typography.caption, fontSize: 10, textTransform: 'none', color: theme.colors.textMuted }}>{note.date}</Text>
    </View>
  );
}

function FilesTab() {
  const theme = useTheme();
  const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = { folder: 'folder', pdf: 'document-text', png: 'image', xlsx: 'grid' };
  return (
    <View style={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.sm }}>
      {mockProjectFiles.map((f) => (
        <View key={f.id} style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, padding: theme.spacing.md, borderRadius: theme.radii.lg, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border }}>
          <Ionicons color={theme.colors.primary} name={f.isFolder ? 'folder' : iconMap[f.type] ?? 'document'} size={24} />
          <View style={{ flex: 1 }}>
            <Text style={{ ...theme.typography.body, color: theme.colors.textPrimary }}>{f.name}</Text>
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>{f.size}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function CoachTab() {
  const theme = useTheme();
  return (
    <View style={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.lg, minHeight: 400 }}>
      {mockCoachMessages.map((m) => (
        <View key={m.id} style={{ alignSelf: m.role === 'assistant' ? 'flex-start' : 'flex-end', maxWidth: '85%', padding: theme.spacing.md, borderRadius: theme.radii.xl, backgroundColor: m.role === 'assistant' ? theme.colors.primaryMuted : theme.colors.primary }}>
          <Text style={{ ...theme.typography.body, color: m.role === 'assistant' ? theme.colors.textPrimary : theme.colors.textOnPrimary }}>{m.text}</Text>
        </View>
      ))}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: theme.spacing.sm }}>
        {mockCoachSuggestions.map((s) => (
          <View key={s} style={{ paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.sm, borderRadius: theme.radii.full, backgroundColor: theme.colors.backgroundTertiary, borderWidth: 1, borderColor: theme.colors.border }}>
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>{s}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: theme.spacing.sm, padding: theme.spacing.md, borderRadius: theme.radii.xl, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border }}>
        <Text style={{ ...theme.typography.body, color: theme.colors.textMuted, flex: 1 }}>Ask your coach...</Text>
        <Ionicons color={theme.colors.primary} name="send" size={20} />
      </View>
    </View>
  );
}
