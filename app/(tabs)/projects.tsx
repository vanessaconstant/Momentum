import { useRouter } from 'expo-router';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/ScreenHeader/ScreenHeader';
import { useGoals, useProjects } from '@/hooks/queries';
import { useTheme } from '@/styles/createTheme';

export default function ProjectsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { data: projects = [], isLoading } = useProjects();
  const { data: goals = [] } = useGoals();
  const goalMap = new Map(goals.map((goal) => [goal.id, goal.title]));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top']}>
      <ScreenHeader leftIcon={null} title="Projects" />
      <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, gap: theme.spacing.md, paddingBottom: 100 }}>
        {isLoading ? (
          <ActivityIndicator color={theme.colors.primary} />
        ) : projects.length === 0 ? (
          <Text style={{ ...theme.typography.body, color: theme.colors.textMuted }}>
            Approved projects will appear here.
          </Text>
        ) : (
          projects.map((project) => (
            <View
              key={project.id}
              style={{
                padding: theme.spacing.lg,
                borderRadius: theme.radii.lg,
                backgroundColor: theme.colors.surface,
                borderWidth: 1,
                borderColor: theme.colors.border,
                gap: theme.spacing.xs,
              }}
            >
              <Text
                style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}
                onPress={() => router.push(`/project/${project.id}`)}
              >
                {project.title}
              </Text>
              <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
                {goalMap.get(project.goal_id) ?? 'Goal'}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
