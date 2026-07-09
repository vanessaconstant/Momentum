import { useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { DidntGetDoneCard } from '@/components/DidntGetDoneCard/DidntGetDoneCard';
import { AdjustDaySheet } from '@/components/Today/AdjustDaySheet';
import { AvatarMenu } from '@/components/Today/AvatarMenu';
import { DreamsStrip } from '@/components/Today/DreamsStrip';
import { FocusSessionCard } from '@/components/Today/FocusSessionCard';
import { ScheduleTimeline } from '@/components/Today/ScheduleTimeline';
import { buildTodayHeaderLines, TodayHeader } from '@/components/Today/TodayHeader';
import { TodayHabitsCard } from '@/components/Today/TodayHabitsCard';
import { Button } from '@/components/Button';
import { useAuth } from '@/hooks/useAuth';
import { useTodayScreen } from '@/hooks/queries/useToday';
import { useOpenReschedule } from '@/hooks/useOpenReschedule';
import { startOfLocalDay } from '@/lib/dateUtils';
import { buildTodaySchedule } from '@/lib/todayScheduleBuilder';
import { useDayScheduleStore } from '@/stores/dayScheduleStore';
import { useTheme } from '@/styles/createTheme';
import type { TodayScheduleItem } from '@/lib/todayScheduleBuilder';

export default function TodayScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { profile, signOut } = useAuth();
  const { data, isLoading, isError, refetch, isRefetching } = useTodayScreen();
  const wakeTime = useDayScheduleStore((state) => state.wakeTime);
  const sleepTime = useDayScheduleStore((state) => state.sleepTime);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const { openTarget } = useOpenReschedule();
  const todayKey = startOfLocalDay().toISOString().slice(0, 10);

  const header = buildTodayHeaderLines(profile?.display_name);
  const avatarInitial = header.firstName.charAt(0).toUpperCase();

  const scheduleItems = useMemo(() => {
    if (!data) return [];
    return buildTodaySchedule({
      wakeTime,
      sleepTime,
      routines: data.routines,
      timeline: data.timeline,
    });
  }, [data, wakeTime, sleepTime]);

  const handleScheduleReschedule = (item: TodayScheduleItem) => {
    if (item.timeline?.taskId) {
      openTarget({
        itemType: 'task',
        sourceType: 'task',
        sourceId: item.timeline.taskId,
        dateKey: todayKey,
        title: item.title,
        scheduledTime: null,
        durationMinutes: null,
        startAt: null,
        endAt: null,
        allDay: true,
        taskId: item.timeline.taskId,
      });
      return;
    }
    if (item.timeline?.habitId) {
      openTarget({
        itemType: 'habit',
        sourceType: 'habit',
        sourceId: item.timeline.habitId,
        dateKey: todayKey,
        title: item.title,
        scheduledTime: null,
        durationMinutes: null,
        startAt: null,
        endAt: null,
        allDay: true,
        habitId: item.timeline.habitId,
      });
      return;
    }
    if (item.timeline?.routineId) {
      openTarget({
        itemType: 'routine',
        sourceType: 'calendar_event',
        sourceId: item.timeline.routineId,
        dateKey: todayKey,
        title: item.title,
        scheduledTime: null,
        durationMinutes: null,
        startAt: null,
        endAt: null,
        allDay: true,
        routineId: item.timeline.routineId,
      });
    }
  };

  const handleSchedulePress = (item: TodayScheduleItem) => {
    if (item.promptAction === 'create-morning-routine' || item.promptAction === 'create-night-routine') {
      router.push('/(tabs)/more');
      return;
    }
    if (item.promptAction === 'add-first-item') {
      router.push('/quick-capture');
      return;
    }
    if (item.timeline?.habitId) {
      router.push(`/habit/${item.timeline.habitId}`);
      return;
    }
    if (item.timeline?.routineId) {
      router.push(`/routine/${item.timeline.routineId}`);
      return;
    }
    if (item.timeline?.taskId) {
      router.push(`/task/${item.timeline.taskId}`);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top']}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={theme.colors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top']}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 120, gap: theme.spacing['2xl'], paddingTop: theme.spacing.sm }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={theme.colors.primary} />
        }
      >
        <TodayHeader
          avatarInitial={avatarInitial}
          dateLabel={header.dateLabel}
          greetingLine={header.greetingLine}
          nameLine={header.nameLine}
          showNotificationDot={(data?.missedTaskCount ?? 0) > 0}
          onAvatarPress={() => setAvatarOpen(true)}
          onNotificationsPress={() => router.push('/(tabs)/more')}
        />

        {isError ? (
          <View style={{ marginHorizontal: theme.spacing.lg, gap: theme.spacing.md }}>
            <Button label="Try again" onPress={() => void refetch()} variant="outline" />
          </View>
        ) : null}

        {!data?.hasProductionData ? (
          <View style={{ gap: theme.spacing['2xl'] }}>
            <DreamsStrip goals={[]} onViewAllPress={() => router.push('/(tabs)/goals')} />
            <TodayHabitsCard habits={[]} onViewAllPress={() => router.push('/(tabs)/progress')} />
            <ScheduleTimeline
              items={scheduleItems}
              onAdjustDayPress={() => setAdjustOpen(true)}
              onItemPress={handleSchedulePress}
              onItemReschedule={handleScheduleReschedule}
              onRoutineOpen={(id) => router.push(`/routine/${id}`)}
            />
            <FocusSessionCard onStartFocus={() => router.push('/focus/timer')} />
            <View style={{ marginHorizontal: theme.spacing.lg }}>
              <Button label="Build a plan" onPress={() => router.push('/dream')} />
            </View>
          </View>
        ) : (
          <View style={{ gap: theme.spacing['2xl'] }}>
            <DreamsStrip
              goals={data.goals}
              onGoalPress={(goal) => router.push(`/goal/${goal.id}`)}
              onViewAllPress={() => router.push('/(tabs)/goals')}
            />

            <TodayHabitsCard
              habits={data.habits}
              onHabitPress={(habit) => router.push(`/habit/${habit.id}`)}
              onViewAllPress={() => router.push('/(tabs)/progress')}
            />

            {data.didntGetDone.length > 0 ? <DidntGetDoneCard items={data.didntGetDone} /> : null}

            <ScheduleTimeline
              items={scheduleItems}
              onAdjustDayPress={() => setAdjustOpen(true)}
              onItemPress={handleSchedulePress}
              onItemReschedule={handleScheduleReschedule}
              onRoutineOpen={(id) => router.push(`/routine/${id}`)}
            />

            <FocusSessionCard onStartFocus={() => router.push('/focus/timer')} />
          </View>
        )}
      </ScrollView>

      <AvatarMenu
        visible={avatarOpen}
        onClose={() => setAvatarOpen(false)}
        onOpenMore={() => {
          setAvatarOpen(false);
          router.push('/(tabs)/more');
        }}
        onSignOut={() => {
          setAvatarOpen(false);
          void signOut();
        }}
      />
      <AdjustDaySheet visible={adjustOpen} onClose={() => setAdjustOpen(false)} />
    </SafeAreaView>
  );
}
