import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Alert, Modal, Pressable, Text, View } from 'react-native';

import {
  useMoveToNextWeek,
  useMoveToToday,
  useMoveToTomorrow,
  useRemoveFromCalendar,
} from '@/hooks/queries/useReschedule';
import { formatDisplayDate, formatDisplayTime } from '@/lib/rescheduleDates';
import { useRescheduleModalStore } from '@/stores/rescheduleModalStore';
import { useTheme } from '@/styles/createTheme';
import type { RescheduleTarget } from '@/types/reschedule';

import { RescheduleDateTimeSheet } from './RescheduleDateTimeSheet';
import { RescheduleDurationSheet } from './RescheduleDurationSheet';

const QUICK_ACTIONS = [
  { key: 'today', label: 'Move to Today', icon: 'today-outline' as const },
  { key: 'tomorrow', label: 'Move to Tomorrow', icon: 'arrow-forward-outline' as const },
  { key: 'nextWeek', label: 'Move to Next Week', icon: 'calendar-outline' as const },
  { key: 'pick', label: 'Pick Date & Time', icon: 'time-outline' as const },
  { key: 'duration', label: 'Change Duration', icon: 'hourglass-outline' as const },
  { key: 'remove', label: 'Remove from Calendar', icon: 'close-circle-outline' as const },
];

export function RescheduleModal() {
  const theme = useTheme();
  const target = useRescheduleModalStore((state) => state.target);
  const close = useRescheduleModalStore((state) => state.close);
  const moveToToday = useMoveToToday();
  const moveToTomorrow = useMoveToTomorrow();
  const moveToNextWeek = useMoveToNextWeek();
  const removeFromCalendar = useRemoveFromCalendar();

  const [dateTimeOpen, setDateTimeOpen] = useState(false);
  const [durationOpen, setDurationOpen] = useState(false);

  const runAndClose = async (action: () => Promise<unknown>) => {
    await action();
    close();
  };

  const handleAction = (key: string, item: RescheduleTarget) => {
    if (key === 'today') {
      void runAndClose(() => moveToToday.mutateAsync(item));
      return;
    }
    if (key === 'tomorrow') {
      void runAndClose(() => moveToTomorrow.mutateAsync(item));
      return;
    }
    if (key === 'nextWeek') {
      void runAndClose(() => moveToNextWeek.mutateAsync(item));
      return;
    }
    if (key === 'pick') {
      setDateTimeOpen(true);
      return;
    }
    if (key === 'duration') {
      setDurationOpen(true);
      return;
    }
    if (key === 'remove') {
      if (item.itemType === 'event') {
        Alert.alert(
          'Remove this event from the calendar?',
          'This will keep the event details but remove the scheduled date/time.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Remove',
              style: 'destructive',
              onPress: () => void runAndClose(() => removeFromCalendar.mutateAsync(item)),
            },
          ],
        );
        return;
      }
      void runAndClose(() => removeFromCalendar.mutateAsync(item));
    }
  };

  return (
    <>
      <Modal animationType="slide" transparent visible={Boolean(target)} onRequestClose={close}>
        <Pressable style={{ flex: 1, backgroundColor: theme.colors.overlay, justifyContent: 'flex-end' }} onPress={close}>
          <Pressable
            onPress={(event) => event.stopPropagation()}
            style={{
              backgroundColor: theme.colors.background,
              borderTopLeftRadius: theme.radii['2xl'],
              borderTopRightRadius: theme.radii['2xl'],
              padding: theme.spacing.lg,
              gap: theme.spacing.lg,
              paddingBottom: theme.spacing['2xl'],
              borderTopWidth: 1,
              borderColor: theme.colors.border,
            }}
          >
            {target ? (
              <>
                <View style={{ gap: theme.spacing.xs }}>
                  <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>Reschedule</Text>
                  <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
                    {target.title}
                  </Text>
                </View>

                <View
                  style={{
                    padding: theme.spacing.md,
                    borderRadius: theme.radii.xl,
                    backgroundColor: theme.colors.surface,
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                    gap: theme.spacing.sm,
                  }}
                >
                  <SummaryRow label="Scheduled for" value={formatDisplayDate(target.dateKey)} />
                  <SummaryRow
                    label="Time"
                    value={formatDisplayTime(target.scheduledTime, target.allDay && !target.scheduledTime)}
                  />
                  {target.durationMinutes ? (
                    <SummaryRow label="Duration" value={`${target.durationMinutes} min`} />
                  ) : null}
                  {target.linkedProjectTitle || target.linkedGoalTitle ? (
                    <SummaryRow
                      label="Linked to"
                      value={[target.linkedProjectTitle, target.linkedGoalTitle].filter(Boolean).join(' · ')}
                    />
                  ) : null}
                </View>

                <View style={{ gap: theme.spacing.sm }}>
                  {QUICK_ACTIONS.map((action) => (
                    <Pressable
                      key={action.key}
                      onPress={() => handleAction(action.key, target)}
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
                      <Ionicons color={theme.colors.primary} name={action.icon} size={18} />
                      <Text style={{ ...theme.typography.body, color: theme.colors.textPrimary }}>{action.label}</Text>
                    </Pressable>
                  ))}
                </View>
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>

      {target ? (
        <>
          <RescheduleDateTimeSheet
            target={target}
            visible={dateTimeOpen}
            onClose={() => {
              setDateTimeOpen(false);
              close();
            }}
          />
          <RescheduleDurationSheet
            target={target}
            visible={durationOpen}
            onClose={() => {
              setDurationOpen(false);
              close();
            }}
          />
        </>
      ) : null}
    </>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: theme.spacing.md }}>
      <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>{label}</Text>
      <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textPrimary, flex: 1, textAlign: 'right' }}>
        {value}
      </Text>
    </View>
  );
}
