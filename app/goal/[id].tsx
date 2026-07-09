import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProgressBar } from '@/components/ProgressBar';
import { useGoal, useMilestones, useProjects } from '@/hooks/queries';
import { computeWeightedProgress } from '@/lib/progress';
import { useTheme } from '@/styles/createTheme';

export default function GoalDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const goalId = typeof id === 'string' ? id : undefined;

  const { data: goal, isLoading: goalLoading } = useGoal(goalId);
  const { data: projects = [], isLoading: projectsLoading } = useProjects({ goalId: goalId! }, { enabled: Boolean(goalId) });

  const { data: allMilestones = [], isLoading: milestonesLoading } = useMilestones(
    {},
    { enabled: projects.length > 0 },
  );

  const goalMilestones = allMilestones.filter((milestone) =>
    projects.some((project) => project.id === milestone.project_id),
  );
  const progress = computeWeightedProgress(goalMilestones);

  if (!goalId || goalLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={theme.colors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (!goal) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: theme.spacing['2xl'] }}>
          <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>Goal not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView contentContainerStyle={{ padding: theme.spacing['2xl'], gap: theme.spacing['2xl'] }}>
        <View style={{ gap: theme.spacing.md }}>
          <Text style={{ ...theme.typography.h1, color: theme.colors.textPrimary }}>{goal.title}</Text>
          {goal.description ? (
            <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>{goal.description}</Text>
          ) : null}
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>PROGRESS</Text>
            <Text style={{ ...theme.typography.h3, color: theme.colors.primary }}>{progress}%</Text>
          </View>
          <ProgressBar progress={progress / 100} />
        </View>

        <View style={{ gap: theme.spacing.md }}>
          <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>PROJECTS</Text>
          {projectsLoading || milestonesLoading ? (
            <ActivityIndicator color={theme.colors.primary} />
          ) : projects.length === 0 ? (
            <Text style={{ ...theme.typography.body, color: theme.colors.textMuted }}>No projects yet.</Text>
          ) : (
            projects.map((project) => (
              <View
                key={project.id}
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
                <Ionicons color={theme.colors.primary} name="folder-outline" size={20} />
                <Text
                  style={{ ...theme.typography.body, color: theme.colors.textPrimary, flex: 1 }}
                  onPress={() => router.push(`/project/${project.id}`)}
                >
                  {project.title}
                </Text>
                <Ionicons color={theme.colors.textMuted} name="chevron-forward" size={18} />
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
