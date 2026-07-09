import { Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface CalendarEmptyStateProps {
  title: string;
  subtitle: string;
}

export function CalendarEmptyState({ title, subtitle }: CalendarEmptyStateProps) {
  const theme = useTheme();

  return (
    <View
      style={{
        marginHorizontal: theme.spacing.lg,
        padding: theme.spacing.xl,
        borderRadius: theme.radii.xl,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        alignItems: 'center',
        gap: theme.spacing.sm,
      }}
    >
      <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
        {title}
      </Text>
      <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary, textAlign: 'center' }}>
        {subtitle}
      </Text>
    </View>
  );
}
