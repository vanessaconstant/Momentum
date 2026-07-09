import { Pressable, Text, TextInput, View } from 'react-native';

import { TaskIcon } from '@/components/TaskIcon';
import { TASK_TITLE_MAX_LENGTH } from '@/lib/createTaskOptions';
import { getHeroSubtitle } from '@/lib/taskDetailPresentation';
import type { TaskIconInput } from '@/lib/taskIconMap';
import { useTheme } from '@/styles/createTheme';

interface TaskHeroProps {
  title: string;
  notes: string;
  taskIcon: TaskIconInput;
  onTitleChange: (title: string) => void;
  onIconPress: () => void;
}

export function TaskHero({ title, notes, taskIcon, onTitleChange, onIconPress }: TaskHeroProps) {
  const theme = useTheme();
  const subtitle = getHeroSubtitle(notes);

  return (
    <View style={{ gap: theme.spacing.lg, paddingHorizontal: theme.spacing.lg }}>
      <Pressable onPress={onIconPress} accessibilityLabel="Change task icon">
        <TaskIcon task={taskIcon} size={28} boxSize={72} style={{ borderRadius: theme.radii.xl }} />
      </Pressable>

      <View style={{ gap: theme.spacing.sm }}>
        <TextInput
          multiline
          maxLength={TASK_TITLE_MAX_LENGTH}
          value={title}
          onChangeText={onTitleChange}
          placeholder="Task title"
          placeholderTextColor={theme.colors.textMuted}
          style={{
            ...theme.typography.h1,
            color: theme.colors.textPrimary,
            padding: 0,
          }}
        />
        {subtitle ? (
          <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary, lineHeight: 22 }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
