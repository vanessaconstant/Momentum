import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { formatDurationLabel } from '@/lib/focusTimer';
import { useTheme } from '@/styles/createTheme';

interface CustomTimeCardProps {
  durationMinutes: number;
  isCustomSelected: boolean;
  disabled?: boolean;
  onPress: () => void;
}

export function CustomTimeCard({
  durationMinutes,
  isCustomSelected,
  disabled = false,
  onPress,
}: CustomTimeCardProps) {
  const theme = useTheme();

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        padding: theme.spacing.md,
        borderRadius: theme.radii.xl,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: isCustomSelected ? theme.colors.primary : theme.colors.border,
        opacity: disabled ? 0.6 : 1,
        ...theme.shadows.sm,
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: theme.colors.primaryMuted,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons color={theme.colors.primary} name="time-outline" size={18} />
      </View>

      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
          Custom time
        </Text>
        <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
          {isCustomSelected
            ? `${formatDurationLabel(durationMinutes)} selected`
            : 'Set any time between 1–180 minutes'}
        </Text>
      </View>

      <Ionicons color={theme.colors.textMuted} name="chevron-forward" size={18} />
    </Pressable>
  );
}
