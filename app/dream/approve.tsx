import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { buildApprovalRouteParams } from '@/features/dream/approvalParams';
import { useDraftEntities, usePlanDraft } from '@/hooks/queries';
import { useApprovePlan } from '@/hooks/queries/usePlanApproval';
import { useTheme } from '@/styles/createTheme';

const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
  flag: 'flag',
  folder: 'folder',
  trophy: 'trophy',
  checkbox: 'checkbox',
  leaf: 'leaf',
  calendar: 'calendar',
  repeat: 'repeat',
  list: 'list',
};

export default function ApproveScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { draft_id: draftIdParam } = useLocalSearchParams<{ draft_id?: string }>();
  const draftId = typeof draftIdParam === 'string' ? draftIdParam : undefined;

  const { data: draft, isLoading: draftLoading } = usePlanDraft(draftId);
  const { data: entities, isLoading: entitiesLoading } = useDraftEntities(draftId);
  const approvePlan = useApprovePlan();

  useEffect(() => {
    if (!draftId && !draftLoading) {
      router.replace('/dream');
    }
  }, [draftId, draftLoading, router]);

  const summary = useMemo(() => {
    if (!entities) return [];
    return [
      { id: 'goal', icon: 'flag', count: entities.goals.length, label: 'Goal' },
      { id: 'projects', icon: 'folder', count: entities.projects.length, label: 'Projects' },
      { id: 'milestones', icon: 'trophy', count: entities.milestones.length, label: 'Milestones' },
      { id: 'tasks', icon: 'checkbox', count: entities.tasks.length, label: 'Tasks' },
      { id: 'habits', icon: 'leaf', count: entities.habits.length, label: 'Habits' },
      { id: 'routines', icon: 'repeat', count: entities.routines.length, label: 'Routines' },
      {
        id: 'events',
        icon: 'calendar',
        count: entities.calendarEvents.length,
        label: 'Calendar events',
      },
    ].filter((item) => item.count > 0);
  }, [entities]);

  const handleApprove = async () => {
    if (!draftId) return;

    try {
      const result = await approvePlan.mutateAsync(draftId);
      router.replace({
        pathname: '/dream/congratulations',
        params: buildApprovalRouteParams({
          goalId: result.goal_id,
          draftId,
          projectCount: result.project_count,
          milestoneCount: result.milestone_count,
          taskCount: result.task_count,
        }),
      });
    } catch {
      // Error rendered below via approvePlan.error
    }
  };

  if (!draftId || draftLoading || entitiesLoading || !entities || !draft) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={theme.colors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView contentContainerStyle={{ padding: theme.spacing['2xl'], gap: theme.spacing['2xl'] }}>
        <View style={{ gap: theme.spacing.md }}>
          <Text style={{ ...theme.typography.h1, color: theme.colors.textPrimary }}>
            Approve your plan
          </Text>
          <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>
            Once approved, we&apos;ll add everything to your calendar and Today screen.
          </Text>
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          {summary.map((item) => (
            <View
              key={item.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.spacing.md,
                padding: theme.spacing.lg,
                borderRadius: theme.radii.lg,
                backgroundColor: theme.colors.surface,
                borderWidth: 1,
                borderColor: theme.colors.border,
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: theme.radii.md,
                  backgroundColor: theme.colors.primaryMuted,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons color={theme.colors.primary} name={iconMap[item.icon] ?? 'ellipse'} size={20} />
              </View>
              <Text
                style={{
                  ...theme.typography.body,
                  fontWeight: theme.fontWeight.medium,
                  color: theme.colors.textPrimary,
                  flex: 1,
                }}
              >
                {item.count} {item.label}
              </Text>
            </View>
          ))}
        </View>

        {approvePlan.isError ? (
          <View
            style={{
              padding: theme.spacing.md,
              borderRadius: theme.radii.lg,
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
            }}
          >
            <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>
              {approvePlan.error.message}
            </Text>
          </View>
        ) : null}

        <Button
          fullWidth
          label={approvePlan.isPending ? 'Approving...' : 'Approve & Continue'}
          onPress={() => void handleApprove()}
          disabled={approvePlan.isPending || draft.status === 'approved'}
        />
        <Pressable onPress={() => router.back()} disabled={approvePlan.isPending}>
          <Text style={{ ...theme.typography.body, color: theme.colors.primary, textAlign: 'center' }}>
            Go Back
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
