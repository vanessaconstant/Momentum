import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface FocusSessionCardProps {
  onStartFocus?: () => void;
}

export function FocusSessionCard({ onStartFocus }: FocusSessionCardProps) {
  const theme = useTheme();

  return (
    <View
      style={{
        marginHorizontal: theme.spacing.lg,
        padding: theme.spacing.lg,
        borderRadius: theme.radii.xl,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        gap: theme.spacing.md,
      }}
    >
      <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>FOCUS SESSION</Text>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
        <View
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            backgroundColor: theme.colors.primaryMuted,
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Ionicons color={theme.colors.primary} name="locate-outline" size={20} />
        </View>

        <View style={{ flex: 1, flexShrink: 1, gap: 2, minWidth: 0 }}>
          <Text
            numberOfLines={1}
            style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}
          >
            Ready to focus?
          </Text>
          <Text
            numberOfLines={2}
            style={{ ...theme.typography.caption, fontSize: 11, textTransform: 'none', color: theme.colors.textSecondary }}
          >
            Eliminate distractions. Get things done.
          </Text>
        </View>

        <Pressable
          onPress={onStartFocus}
          style={{
            flexShrink: 0,
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.xs,
            backgroundColor: theme.colors.primary,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.sm,
            borderRadius: theme.radii.lg,
          }}
        >
          <Ionicons color={theme.colors.textOnPrimary} name="play" size={14} />
          <Text
            style={{
              ...theme.typography.bodySmall,
              fontWeight: theme.fontWeight.semibold,
              color: theme.colors.textOnPrimary,
            }}
          >
            Start Focus
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
