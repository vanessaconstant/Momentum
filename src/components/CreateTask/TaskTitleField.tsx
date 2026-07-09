import { Text, TextInput, View } from 'react-native';

import { TaskIcon } from '@/components/TaskIcon';
import { TASK_TITLE_MAX_LENGTH } from '@/lib/createTaskOptions';
import { getTaskIcon, type TaskCategory } from '@/lib/taskIconMap';
import { useTheme } from '@/styles/createTheme';

interface TaskTitleFieldProps {
  value: string;
  onChange: (value: string) => void;
  projectTitle?: string | null;
  category?: TaskCategory | null;
}

export function TaskTitleField({ value, onChange, projectTitle, category }: TaskTitleFieldProps) {
  const theme = useTheme();
  const previewIcon = value.trim()
    ? getTaskIcon({ title: value, category, projectTitle })
    : null;

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>
        TASK TITLE <Text style={{ color: theme.colors.error }}>*</Text>
      </Text>
      <View
        style={{
          borderRadius: theme.radii.xl,
          backgroundColor: theme.colors.surface,
          borderWidth: 1,
          borderColor: theme.colors.border,
          padding: theme.spacing.lg,
          minHeight: 120,
          gap: theme.spacing.sm,
        }}
      >
        {previewIcon ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
            <TaskIcon
              task={{ title: value, category, projectTitle }}
              size={16}
              boxSize={32}
            />
            <Text style={{ ...theme.typography.caption, textTransform: 'none', color: theme.colors.textMuted }}>
              {previewIcon.label}
            </Text>
          </View>
        ) : null}
        <TextInput
          multiline
          maxLength={TASK_TITLE_MAX_LENGTH}
          placeholder="What needs to be done?"
          placeholderTextColor={theme.colors.textMuted}
          value={value}
          onChangeText={onChange}
          style={{
            ...theme.typography.h3,
            color: theme.colors.textPrimary,
            minHeight: 56,
            textAlignVertical: 'top',
          }}
        />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: theme.spacing.md }}>
          <Text style={{ flex: 1, ...theme.typography.caption, textTransform: 'none', color: theme.colors.textMuted }}>
            Be specific. Example: Send refinance email to lender.
          </Text>
          <Text style={{ ...theme.typography.caption, textTransform: 'none', color: theme.colors.textMuted }}>
            {value.length}/{TASK_TITLE_MAX_LENGTH}
          </Text>
        </View>
      </View>
    </View>
  );
}
