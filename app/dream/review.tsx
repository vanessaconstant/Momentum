import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { useDraftEntities, usePlanDraft } from '@/hooks/queries';
import { useTheme } from '@/styles/createTheme';

function formatDueDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function ReviewScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { draft_id: draftIdParam } = useLocalSearchParams<{ draft_id?: string }>();
  const draftId = typeof draftIdParam === 'string' ? draftIdParam : undefined;

  const { data: draft, isLoading: draftLoading } = usePlanDraft(draftId);
  const { data: entities, isLoading: entitiesLoading } = useDraftEntities(draftId);

  useEffect(() => {
    if (!draftId && !draftLoading) {
      router.replace('/dream');
    }
  }, [draftId, draftLoading, router]);

  if (!draftId || draftLoading || entitiesLoading || !entities || !draft) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={theme.colors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  const goal = entities.goals[0];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView contentContainerStyle={{ padding: theme.spacing['2xl'], gap: theme.spacing['2xl'] }}>
        <View style={{ gap: theme.spacing.md }}>
          <Text style={{ ...theme.typography.h1, color: theme.colors.textPrimary }}>
            Here&apos;s your draft plan
          </Text>
          <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>
            Review and customize before you approve.
          </Text>
        </View>

        <View
          style={{
            padding: theme.spacing.lg,
            borderRadius: theme.radii.xl,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
            gap: theme.spacing.sm,
          }}
        >
          <Text style={{ ...theme.typography.caption, color: theme.colors.textMuted }}>YOUR GOAL</Text>
          <Text style={{ ...theme.typography.h2, color: theme.colors.textPrimary }}>
            {goal?.title ?? draft.dream_text}
          </Text>
        </View>

        <View style={{ gap: theme.spacing.md }}>
          <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>PROJECTS</Text>
          {entities.projects.map((project) => (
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
                <Ionicons color={theme.colors.primary} name="folder" size={18} />
              </View>
              <Text
                style={{
                  ...theme.typography.body,
                  fontWeight: theme.fontWeight.medium,
                  color: theme.colors.textPrimary,
                }}
              >
                {project.title}
              </Text>
            </View>
          ))}
        </View>

        <View style={{ gap: theme.spacing.md }}>
          <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>
            MILESTONES
          </Text>
          {entities.milestones.map((milestone) => (
            <View
              key={milestone.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: theme.spacing.md,
                borderRadius: theme.radii.lg,
                backgroundColor: theme.colors.surface,
                borderWidth: 1,
                borderColor: theme.colors.border,
              }}
            >
              <Text style={{ ...theme.typography.body, color: theme.colors.textPrimary, flex: 1 }}>
                {milestone.title}
              </Text>
              {milestone.due_date ? (
                <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
                  {formatDueDate(milestone.due_date)}
                </Text>
              ) : null}
            </View>
          ))}
        </View>

        <Button
          fullWidth
          label="Approve Plan"
          onPress={() =>
            router.push({
              pathname: '/dream/approve',
              params: { draft_id: draftId },
            })
          }
        />
      </ScrollView>
    </SafeAreaView>
  );
}
