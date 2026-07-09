import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { TaskCheckbox } from '@/components/TaskCheckbox';
import { useToggleRoutineStep } from '@/hooks/queries/useRoutineCompletions';
import { startOfLocalDay } from '@/lib/dateUtils';
import { useTheme } from '@/styles/createTheme';
import type { TodayRoutineCardItem } from '@/types/today';

interface RoutineTimelineCardProps {
  routine: TodayRoutineCardItem;
  defaultExpanded?: boolean;
  onOpenDetail?: () => void;
}

export function RoutineTimelineCard({
  routine,
  defaultExpanded = true,
  onOpenDetail,
}: RoutineTimelineCardProps) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const toggleStep = useToggleRoutineStep();
  const todayKey = startOfLocalDay().toISOString().slice(0, 10);
  const iconName = routine.slot === 'night' ? 'moon-outline' : 'sunny-outline';
  const iconColor = routine.slot === 'night' ? '#A78BFA' : '#FBBF24';

  const leftColumn = routine.steps.filter((_, index) => index % 2 === 0);
  const rightColumn = routine.steps.filter((_, index) => index % 2 === 1);

  return (
    <View
      style={{
        borderRadius: theme.radii.lg,
        backgroundColor: theme.colors.backgroundSecondary,
        borderWidth: 1,
        borderColor: theme.colors.border,
        padding: theme.spacing.md,
        gap: theme.spacing.sm,
      }}
    >
      <Pressable
        onPress={onOpenDetail}
        style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}
      >
        <View
          style={{
            width: 34,
            height: 34,
            borderRadius: 17,
            backgroundColor: theme.colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons color={iconColor} name={iconName} size={18} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
            {routine.title}
          </Text>
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
            {routine.completedCount} / {routine.totalCount} completed
          </Text>
        </View>
        <Pressable onPress={() => setExpanded((value) => !value)} hitSlop={8}>
          <Ionicons color={theme.colors.textMuted} name={expanded ? 'chevron-up' : 'chevron-down'} size={18} />
        </Pressable>
      </Pressable>

      {expanded ? (
        <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
          {[leftColumn, rightColumn].map((column, columnIndex) => (
            <View key={columnIndex} style={{ flex: 1, gap: theme.spacing.xs }}>
              {column.map((step) => (
                <TaskCheckbox
                  key={step.id}
                  checked={step.completed}
                  label={step.title}
                  onPress={() => {
                    void toggleStep.mutateAsync({
                      routineId: routine.id,
                      routineStepId: step.id,
                      completedOn: todayKey,
                    });
                  }}
                />
              ))}
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
