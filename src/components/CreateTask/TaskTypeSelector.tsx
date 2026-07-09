import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';
import type { TaskTypeMode } from '@/types/createTask';

interface TaskTypeSelectorProps {
  value: TaskTypeMode;
  onChange: (value: TaskTypeMode) => void;
}

const OPTIONS: { value: TaskTypeMode; title: string; subtitle: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  {
    value: 'standalone',
    title: 'Standalone',
    subtitle: "This task isn't part of a project.",
    icon: 'ellipse-outline',
  },
  {
    value: 'project',
    title: 'Add to Project',
    subtitle: 'This task belongs to a project.',
    icon: 'folder-outline',
  },
];

export function TaskTypeSelector({ value, onChange }: TaskTypeSelectorProps) {
  const theme = useTheme();

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>TASK TYPE</Text>
      <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
        {OPTIONS.map((option) => {
          const selected = value === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              style={{
                flex: 1,
                padding: theme.spacing.md,
                borderRadius: theme.radii.xl,
                backgroundColor: theme.colors.surface,
                borderWidth: 1.5,
                borderColor: selected ? theme.colors.primary : theme.colors.border,
                gap: theme.spacing.sm,
                minHeight: 120,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    backgroundColor: selected ? theme.colors.primaryMuted : theme.colors.backgroundSecondary,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons
                    color={selected ? theme.colors.primary : theme.colors.textMuted}
                    name={selected ? 'checkmark-circle' : option.icon}
                    size={16}
                  />
                </View>
                <Ionicons
                  color={selected ? theme.colors.primary : theme.colors.borderStrong}
                  name={selected ? 'checkmark-circle' : 'ellipse-outline'}
                  size={18}
                />
              </View>
              <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
                {option.title}
              </Text>
              <Text style={{ ...theme.typography.caption, textTransform: 'none', color: theme.colors.textMuted }}>
                {option.subtitle}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
