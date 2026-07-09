import { Pressable, Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';
import type { TodayFocusItem } from '@/types/today';

interface TodaysFocusCardProps {
  focus: TodayFocusItem;
  onStartFocus?: () => void;
}

export function TodaysFocusCard({ focus, onStartFocus }: TodaysFocusCardProps) {
  const theme = useTheme();

  return (
    <View
      style={{
        marginHorizontal: theme.spacing.lg,
        padding: theme.spacing.xl,
        borderRadius: theme.radii['2xl'],
        backgroundColor: theme.colors.primary,
        gap: theme.spacing.md,
        ...theme.shadows.lg,
      }}
    >
      <Text style={{ ...theme.typography.bodySmall, color: 'rgba(255,255,255,0.75)' }}>
        If you only do one thing today…
      </Text>
      <Text style={{ ...theme.typography.h2, color: theme.colors.textOnPrimary }}>{focus.title}</Text>

      <View style={{ gap: theme.spacing.xs, marginTop: theme.spacing.xs }}>
        {focus.goalTitle ? (
          <Text style={{ ...theme.typography.bodySmall, color: 'rgba(255,255,255,0.8)' }}>
            Goal · {focus.goalTitle}
          </Text>
        ) : null}
        {focus.projectTitle ? (
          <Text style={{ ...theme.typography.bodySmall, color: 'rgba(255,255,255,0.8)' }}>
            Project · {focus.projectTitle}
          </Text>
        ) : null}
        {focus.milestoneTitle ? (
          <Text style={{ ...theme.typography.bodySmall, color: 'rgba(255,255,255,0.8)' }}>
            Milestone · {focus.milestoneTitle}
          </Text>
        ) : null}
        {focus.estimatedMinutes ? (
          <Text style={{ ...theme.typography.label, color: 'rgba(255,255,255,0.9)' }}>
            About {focus.estimatedMinutes} minutes
          </Text>
        ) : null}
      </View>

      <Pressable
        style={{
          marginTop: theme.spacing.sm,
          paddingVertical: theme.spacing.md,
          borderRadius: theme.radii.lg,
          backgroundColor: theme.colors.textOnPrimary,
          alignItems: 'center',
        }}
        onPress={onStartFocus}
      >
        <Text style={{ ...theme.typography.button, color: theme.colors.primary }}>Start Focus</Text>
      </Pressable>
    </View>
  );
}
