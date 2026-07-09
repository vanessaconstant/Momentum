import { Pressable, ScrollView, Text } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface FilterChipsProps {
  chips: readonly string[];
  active: string;
  onSelect: (chip: string) => void;
}

export function FilterChips({ chips, active, onSelect }: FilterChipsProps) {
  const theme = useTheme();

  return (
    <ScrollView
      horizontal
      contentContainerStyle={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.sm }}
      showsHorizontalScrollIndicator={false}
    >
      {chips.map((chip) => {
        const isActive = chip === active;
        return (
          <Pressable
            key={chip}
            style={{
              paddingHorizontal: theme.spacing.lg,
              paddingVertical: theme.spacing.sm,
              borderRadius: theme.radii.full,
              backgroundColor: isActive ? theme.colors.primary : theme.colors.backgroundTertiary,
              borderWidth: 1,
              borderColor: isActive ? theme.colors.primary : theme.colors.border,
            }}
            onPress={() => onSelect(chip)}
          >
            <Text
              style={{
                ...theme.typography.bodySmall,
                fontWeight: theme.fontWeight.medium,
                color: isActive ? theme.colors.textOnPrimary : theme.colors.textSecondary,
              }}
            >
              {chip}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
