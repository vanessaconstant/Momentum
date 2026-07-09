import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { Badge } from '@/components/Badge';
import { TaskIcon } from '@/components/TaskIcon';
import { buildTaskIconInput } from '@/lib/taskIconMap';
import { useOpenReschedule } from '@/hooks/useOpenReschedule';
import {
  useCompleteMissedTask,
  useDeleteMissedTask,
  useMoveMissedTaskToBacklog,
  useMoveMissedTaskToLater,
} from '@/hooks/queries/useMissedTasks';
import { formatDidntGetDoneSubtitle } from '@/lib/taskMissed';
import { useTheme } from '@/styles/createTheme';
import type { DidntGetDoneItem } from '@/types/today';

interface DidntGetDoneCardProps {
  items: DidntGetDoneItem[];
}

const ACTIONS = [
  { key: 'complete', label: 'Complete' },
  { key: 'reschedule', label: 'Reschedule' },
  { key: 'later', label: 'Move to Later' },
  { key: 'backlog', label: 'Move to Backlog' },
  { key: 'delete', label: 'Delete' },
] as const;

type ActionKey = (typeof ACTIONS)[number]['key'];

export function DidntGetDoneCard({ items }: DidntGetDoneCardProps) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);
  const { openMissedItem } = useOpenReschedule();

  const completeTask = useCompleteMissedTask();
  const moveToLater = useMoveMissedTaskToLater();
  const moveToBacklog = useMoveMissedTaskToBacklog();
  const deleteTask = useDeleteMissedTask();

  if (items.length === 0) return null;

  const handleAction = (item: DidntGetDoneItem, action: ActionKey) => {
    if (action === 'complete') {
      void completeTask.mutateAsync(item.id);
      return;
    }
    if (action === 'reschedule') {
      openMissedItem(item);
      return;
    }
    if (action === 'later') {
      void moveToLater.mutateAsync(item.id);
      return;
    }
    if (action === 'backlog') {
      void moveToBacklog.mutateAsync(item.id);
      return;
    }
    if (action === 'delete') {
      Alert.alert('Delete this task?', 'This will remove it from your plan.', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => void deleteTask.mutateAsync(item.id),
        },
      ]);
    }
  };

  return (
    <View
      style={{
        marginHorizontal: theme.spacing.lg,
        borderRadius: theme.radii.xl,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        overflow: 'hidden',
      }}
    >
      <Pressable
        onPress={() => setExpanded((value) => !value)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.md,
          padding: theme.spacing.lg,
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
          <Ionicons color={theme.colors.primary} name="layers-outline" size={18} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
            Didn&apos;t Get Done
          </Text>
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
            Choose what to do next · {formatDidntGetDoneSubtitle(items.length)}
          </Text>
        </View>
        <Badge label={String(items.length)} variant="primary" />
        <Ionicons color={theme.colors.textMuted} name={expanded ? 'chevron-up' : 'chevron-down'} size={18} />
      </Pressable>

      {expanded
        ? items.map((item, index) => {
            const linkedTo = [item.projectTitle, item.goalTitle].filter(Boolean).join(' · ');

            return (
              <View
                key={item.id}
                style={{
                  padding: theme.spacing.lg,
                  gap: theme.spacing.md,
                  borderTopWidth: 1,
                  borderTopColor: theme.colors.border,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.sm }}>
                  <TaskIcon
                    task={buildTaskIconInput(
                      {
                        title: item.title,
                        category: item.category,
                        icon_key: item.iconKey,
                        icon_color: item.iconColor,
                      },
                      item.projectTitle,
                    )}
                    size={14}
                    boxSize={30}
                  />
                  <View style={{ flex: 1, gap: theme.spacing.xxs }}>
                    <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.medium, color: theme.colors.textPrimary }}>
                      {item.title}
                    </Text>
                    <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
                      {item.scheduleLabel}
                      {linkedTo ? ` · ${linkedTo}` : ''}
                    </Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
                  {ACTIONS.map((action) => (
                    <Pressable
                      key={action.key}
                      onPress={() => handleAction(item, action.key)}
                      style={{
                        paddingHorizontal: theme.spacing.md,
                        paddingVertical: theme.spacing.sm,
                        borderRadius: theme.radii.full,
                        backgroundColor:
                          action.key === 'complete' ? theme.colors.primaryMuted : theme.colors.backgroundSecondary,
                        borderWidth: 1,
                        borderColor: action.key === 'complete' ? theme.colors.primary : theme.colors.border,
                      }}
                    >
                      <Text
                        style={{
                          ...theme.typography.caption,
                          fontSize: 10,
                          textTransform: 'none',
                          color: action.key === 'complete' ? theme.colors.primary : theme.colors.textSecondary,
                          fontWeight: action.key === 'complete' ? theme.fontWeight.semibold : theme.fontWeight.medium,
                        }}
                      >
                        {action.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            );
          })
        : null}
    </View>
  );
}
