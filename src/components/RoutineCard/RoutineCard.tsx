import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { ProgressBar } from '@/components/ProgressBar';
import { useTheme } from '@/styles/createTheme';
import type { TodayRoutineCardItem } from '@/types/today';

interface RoutineCardProps {
  routine: TodayRoutineCardItem;
  onPress?: () => void;
}

export function RoutineCard({ routine, onPress }: RoutineCardProps) {
  const theme = useTheme();
  const progress = routine.totalCount > 0 ? routine.completedCount / routine.totalCount : 0;
  const isComplete = routine.totalCount > 0 && routine.completedCount >= routine.totalCount;

  return (
    <Pressable
      style={{
        marginHorizontal: theme.spacing.lg,
        padding: theme.spacing.md,
        borderRadius: theme.radii.xl,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        gap: theme.spacing.sm,
      }}
      onPress={onPress}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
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
          <Ionicons color={theme.colors.primary} name="repeat-outline" size={18} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
            {routine.title}
          </Text>
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
            {routine.completedCount}/{routine.totalCount} completed
            {routine.scheduledTimeLabel ? ` · ${routine.scheduledTimeLabel}` : ''}
          </Text>
        </View>
        {isComplete ? (
          <Ionicons color={theme.colors.success} name="checkmark-circle" size={22} />
        ) : (
          <Ionicons color={theme.colors.textMuted} name="chevron-forward" size={18} />
        )}
      </View>
      {routine.totalCount > 0 ? <ProgressBar progress={progress} size="sm" /> : null}
    </Pressable>
  );
}
