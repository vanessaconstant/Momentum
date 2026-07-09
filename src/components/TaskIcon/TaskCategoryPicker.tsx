import { Pressable, Text, View } from 'react-native';

import { TaskIcon } from '@/components/TaskIcon/TaskIcon';
import { TASK_CATEGORIES, TASK_ICON_MAP, type TaskCategory } from '@/lib/taskIconMap';
import { useTheme } from '@/styles/createTheme';

interface TaskCategoryPickerProps {
  selectedCategory: TaskCategory;
  title: string;
  projectTitle?: string | null;
  onSelect: (category: TaskCategory) => void;
}

export function TaskCategoryPicker({
  selectedCategory,
  title,
  projectTitle,
  onSelect,
}: TaskCategoryPickerProps) {
  const theme = useTheme();

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>TASK ICON</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
        {TASK_CATEGORIES.map((category) => {
          const selected = selectedCategory === category;
          const meta = TASK_ICON_MAP[category];
          return (
            <Pressable
              key={category}
              onPress={() => onSelect(category)}
              style={{
                width: '30%',
                minWidth: 96,
                padding: theme.spacing.sm,
                borderRadius: theme.radii.lg,
                backgroundColor: selected ? theme.colors.primaryMuted : theme.colors.surface,
                borderWidth: 1,
                borderColor: selected ? theme.colors.primary : theme.colors.border,
                alignItems: 'center',
                gap: theme.spacing.xs,
              }}
            >
              <TaskIcon
                task={{ title, category, projectTitle }}
                size={14}
                boxSize={28}
              />
              <Text
                numberOfLines={1}
                style={{
                  ...theme.typography.caption,
                  textTransform: 'none',
                  color: selected ? theme.colors.primary : theme.colors.textSecondary,
                  textAlign: 'center',
                }}
              >
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
