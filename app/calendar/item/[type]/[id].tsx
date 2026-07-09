import { Ionicons } from '@expo/vector-icons';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { useCalendarEvent } from '@/hooks/queries';
import { useMilestone } from '@/hooks/queries/useMilestones';
import { useOpenReschedule } from '@/hooks/useOpenReschedule';
import { formatEventSchedule } from '@/lib/dateUtils';
import { rescheduleTargetFromEvent, rescheduleTargetFromMilestone } from '@/lib/rescheduleTargets';
import { CALENDAR_TYPE_LABELS, type CalendarItemType } from '@/types/calendar';
import { useTheme } from '@/styles/createTheme';

export default function CalendarItemDetailScreen() {
  const { type, id } = useLocalSearchParams<{ type?: string; id?: string }>();
  const itemType = typeof type === 'string' ? (type as CalendarItemType) : undefined;
  const itemId = typeof id === 'string' ? id : undefined;

  if (itemType === 'task' && itemId) {
    return <Redirect href={`/task/${itemId}`} />;
  }

  return <CalendarItemDetailContent itemType={itemType} itemId={itemId} />;
}

function CalendarItemDetailContent({
  itemType,
  itemId,
}: {
  itemType?: CalendarItemType;
  itemId?: string;
}) {
  const theme = useTheme();
  const router = useRouter();
  const { openTarget } = useOpenReschedule();

  const { data: event, isLoading: eventLoading } = useCalendarEvent(itemType === 'event' ? itemId : undefined);
  const { data: milestone, isLoading: milestoneLoading } = useMilestone(
    itemType === 'milestone' ? itemId : undefined,
  );

  const isLoading = eventLoading || milestoneLoading;

  if (!itemType || !itemId || isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={theme.colors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  const title = event?.title ?? milestone?.title ?? 'Calendar item';
  const description = event?.notes ?? milestone?.description;
  const schedule = event
    ? formatEventSchedule(event.start_at, event.all_day)
    : milestone?.due_date ?? 'Not scheduled';
  const status = milestone?.status ?? 'Scheduled';
  const typeLabel = CALENDAR_TYPE_LABELS[itemType] ?? 'Item';

  const handleReschedule = () => {
    if (event) {
      openTarget(rescheduleTargetFromEvent(event));
      return;
    }
    if (milestone) {
      openTarget(rescheduleTargetFromMilestone(milestone));
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, gap: theme.spacing.lg }}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons color={theme.colors.textPrimary} name="arrow-back" size={24} />
        </Pressable>

        <View style={{ gap: theme.spacing.sm }}>
          <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>{typeLabel.toUpperCase()}</Text>
          <Text style={{ ...theme.typography.h1, color: theme.colors.textPrimary }}>{title}</Text>
        </View>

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
          <DetailRow label="When" value={schedule} />
          <DetailRow label="Status" value={status} />
          {description ? <DetailRow label="Notes" value={description} /> : null}
        </View>

        {(event || milestone?.due_date) ? <Button label="Reschedule" onPress={handleReschedule} /> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.spacing.xxs }}>
      <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>{label.toUpperCase()}</Text>
      <Text style={{ ...theme.typography.body, color: theme.colors.textPrimary }}>{value}</Text>
    </View>
  );
}
