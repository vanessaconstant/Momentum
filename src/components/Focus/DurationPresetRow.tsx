import { Pressable, Text, View } from 'react-native';

import { FOCUS_PRESET_DURATIONS } from '@/lib/focusTimer';
import { useTheme } from '@/styles/createTheme';

interface DurationPresetRowProps {
  selectedMinutes: number;
  isCustomSelected: boolean;
  disabled?: boolean;
  onSelect: (minutes: number) => void;
}

export function DurationPresetRow({
  selectedMinutes,
  isCustomSelected,
  disabled = false,
  onSelect,
}: DurationPresetRowProps) {
  const theme = useTheme();

  return (
    <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
      {FOCUS_PRESET_DURATIONS.map((option) => {
        const selected = !isCustomSelected && selectedMinutes === option;

        return (
          <Pressable
            key={option}
            disabled={disabled}
            onPress={() => onSelect(option)}
            style={{
              flex: 1,
              minHeight: 72,
              borderRadius: theme.radii.xl,
              backgroundColor: selected ? theme.colors.primaryMuted : theme.colors.surface,
              borderWidth: 1.5,
              borderColor: selected ? theme.colors.primary : theme.colors.border,
              alignItems: 'center',
              justifyContent: 'center',
              gap: theme.spacing.xxs,
              opacity: disabled ? 0.6 : 1,
              ...theme.shadows.sm,
            }}
          >
            <Text
              style={{
                ...theme.typography.h3,
                color: selected ? theme.colors.primary : theme.colors.textPrimary,
              }}
            >
              {option}
            </Text>
            <Text
              style={{
                ...theme.typography.caption,
                textTransform: 'none',
                color: selected ? theme.colors.primary : theme.colors.textMuted,
              }}
            >
              min
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
