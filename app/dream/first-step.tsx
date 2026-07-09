import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { parseApprovalRouteParams } from '@/features/dream/approvalParams';
import { useFirstProjectId, useFirstStepDetails } from '@/hooks/queries/useApprovedPlan';
import { formatEventSchedule } from '@/lib/dateUtils';
import { useTheme } from '@/styles/createTheme';

export default function FirstStepScreen() {
  const theme = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<Record<string, string | string[]>>();
  const approval = parseApprovalRouteParams(params);

  const firstStepQuery = useFirstStepDetails(approval.goalId, approval.draftId);
  const firstProjectQuery = useFirstProjectId(approval.goalId);

  useEffect(() => {
    if (!approval.goalId) {
      router.replace('/dream');
    }
  }, [approval.goalId, router]);

  const openMyPlan = () => {
    const projectId = firstProjectQuery.data;
    if (projectId) {
      router.push(`/project/${projectId}`);
      return;
    }
    router.replace('/(tabs)/goals');
  };

  const goToToday = () => {
    router.replace('/(tabs)/today');
  };

  if (!approval.goalId || firstStepQuery.isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={theme.colors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  const details = firstStepQuery.data;
  const event = details?.event ?? null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ flex: 1, padding: theme.spacing['2xl'], gap: theme.spacing['2xl'] }}>
        <View style={{ gap: theme.spacing.md }}>
          <Text style={{ ...theme.typography.h1, color: theme.colors.textPrimary }}>
            Your first step
          </Text>
          <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>
            Start small. Momentum builds from here.
          </Text>
        </View>

        {event ? (
          <View
            style={{
              padding: theme.spacing.lg,
              borderRadius: theme.radii.xl,
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
              gap: theme.spacing.md,
            }}
          >
            <View style={{ flexDirection: 'row', gap: theme.spacing.md, alignItems: 'flex-start' }}>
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
                <Ionicons color={theme.colors.primary} name="calendar-outline" size={20} />
              </View>
              <View style={{ flex: 1, gap: theme.spacing.xs }}>
                <Text
                  style={{
                    ...theme.typography.h3,
                    color: theme.colors.textPrimary,
                  }}
                >
                  {event.title}
                </Text>
                <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
                  {formatEventSchedule(event.start_at, event.all_day)}
                </Text>
              </View>
            </View>

            {(details?.goal || details?.project || details?.estimatedMinutes) && (
              <View style={{ gap: theme.spacing.xs }}>
                {details.goal ? (
                  <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
                    Goal · {details.goal.title}
                  </Text>
                ) : null}
                {details.project ? (
                  <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
                    Project · {details.project.title}
                  </Text>
                ) : null}
                {details.estimatedMinutes ? (
                  <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
                    About {details.estimatedMinutes} minutes
                  </Text>
                ) : null}
              </View>
            )}
          </View>
        ) : (
          <View
            style={{
              padding: theme.spacing.lg,
              borderRadius: theme.radii.xl,
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
              gap: theme.spacing.md,
            }}
          >
            <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>
              Your plan is live. Open it anytime to see what comes next.
            </Text>
            <Button label="Open My Plan" onPress={openMyPlan} />
          </View>
        )}

        <View style={{ marginTop: 'auto', gap: theme.spacing.md }}>
          {event ? (
            <>
              <Button fullWidth label="Go to Today" onPress={goToToday} />
              <Button fullWidth label="Open My Plan" variant="outline" onPress={openMyPlan} />
            </>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}
