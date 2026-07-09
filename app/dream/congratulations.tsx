import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Easing, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import {
  buildApprovalRouteParams,
  parseApprovalRouteParams,
} from '@/features/dream/approvalParams';
import { useApprovedPlanSummary, useFirstProjectId } from '@/hooks/queries/useApprovedPlan';
import { useTheme } from '@/styles/createTheme';

function CelebrationIcon({ color, mutedColor }: { color: string; mutedColor: string }) {
  const scale = useRef(new Animated.Value(0.92)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(scale, {
            toValue: 1,
            duration: 1400,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 0.92,
            duration: 1400,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ),
    ]).start();
  }, [opacity, scale]);

  return (
    <Animated.View style={{ opacity, transform: [{ scale }] }}>
      <View
        style={{
          width: 96,
          height: 96,
          borderRadius: 48,
          backgroundColor: mutedColor,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons color={color} name="map-outline" size={44} />
      </View>
    </Animated.View>
  );
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  const theme = useTheme();

  return (
    <View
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
        <Ionicons color={theme.colors.primary} name={icon} size={20} />
      </View>
      <View style={{ flex: 1, gap: theme.spacing.xs }}>
        <Text style={{ ...theme.typography.caption, color: theme.colors.textMuted }}>{label}</Text>
        <Text style={{ ...theme.typography.body, color: theme.colors.textPrimary, fontWeight: theme.fontWeight.medium }}>
          {value}
        </Text>
      </View>
    </View>
  );
}

export default function CongratulationsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<Record<string, string | string[]>>();
  const approval = parseApprovalRouteParams(params);

  const summaryQuery = useApprovedPlanSummary(
    approval.goalId
      ? {
          goalId: approval.goalId,
          draftId: approval.draftId,
          projectCount: approval.projectCount,
          milestoneCount: approval.milestoneCount,
        }
      : undefined,
  );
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

  const goToFirstStep = () => {
    if (!approval.goalId) return;
    router.push({
      pathname: '/dream/first-step',
      params: buildApprovalRouteParams({
        goalId: approval.goalId,
        draftId: approval.draftId,
        projectCount: approval.projectCount ?? summaryQuery.data?.projectCount ?? 0,
        milestoneCount: approval.milestoneCount ?? summaryQuery.data?.milestoneCount ?? 0,
        taskCount: approval.taskCount ?? 0,
      }),
    });
  };

  if (!approval.goalId || summaryQuery.isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={theme.colors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  const summary = summaryQuery.data;
  const goalLabel = 'Goal created';
  const projectLabel = 'Projects created';
  const milestoneLabel = 'Milestones created';
  const weekLabel = 'First week scheduled';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        contentContainerStyle={{
          padding: theme.spacing['2xl'],
          gap: theme.spacing['2xl'],
          flexGrow: 1,
          justifyContent: 'center',
        }}
      >
        <View style={{ alignItems: 'center', gap: theme.spacing['2xl'] }}>
          <CelebrationIcon color={theme.colors.primary} mutedColor={theme.colors.primaryMuted} />
          <View style={{ gap: theme.spacing.md, alignItems: 'center' }}>
            <Text
              style={{
                ...theme.typography.h1,
                color: theme.colors.textPrimary,
                textAlign: 'center',
              }}
            >
              Your roadmap is ready.
            </Text>
            <Text
              style={{
                ...theme.typography.body,
                color: theme.colors.textSecondary,
                textAlign: 'center',
              }}
            >
              Momentum added your first steps to your calendar.
            </Text>
          </View>
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <SummaryCard
            icon="flag"
            label={goalLabel}
            value={summary?.goalTitle ?? '1 goal'}
          />
          <SummaryCard
            icon="folder"
            label={projectLabel}
            value={String(summary?.projectCount ?? approval.projectCount ?? 0)}
          />
          <SummaryCard
            icon="trophy"
            label={milestoneLabel}
            value={String(summary?.milestoneCount ?? approval.milestoneCount ?? 0)}
          />
          <SummaryCard
            icon="calendar"
            label={weekLabel}
            value={String(summary?.firstWeekEventCount ?? 0)}
          />
        </View>

        <View style={{ gap: theme.spacing.md }}>
          <Button fullWidth label="Open My Plan" onPress={openMyPlan} />
          <Button fullWidth label="Go to Today" variant="outline" onPress={goToFirstStep} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
