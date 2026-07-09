import { Pressable, Text, View } from 'react-native';

import { TextArea } from '@/components/TextArea';
import { TextInput } from '@/components/TextInput';
import type { DiscoveryAnswerValue, DiscoveryQuestion } from '@/types/discovery';
import { useTheme } from '@/styles/createTheme';

interface DiscoveryQuestionFieldProps {
  question: DiscoveryQuestion;
  value: DiscoveryAnswerValue;
  onChange: (value: DiscoveryAnswerValue) => void;
  error?: string | null;
}

export function DiscoveryQuestionField({
  question,
  value,
  onChange,
  error,
}: DiscoveryQuestionFieldProps) {
  const theme = useTheme();

  if (question.answer_type === 'choice' && question.options) {
    return (
      <View style={{ gap: theme.spacing.sm }}>
        {question.options.map((option) => {
          const selected = value === option.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              style={{
                paddingHorizontal: theme.spacing.lg,
                paddingVertical: theme.spacing.md,
                borderRadius: theme.radii.lg,
                borderWidth: 1.5,
                borderColor: selected ? theme.colors.primary : theme.colors.border,
                backgroundColor: selected ? theme.colors.primaryMuted : theme.colors.surface,
              }}
              onPress={() => onChange(option.value)}
            >
              <Text
                style={{
                  ...theme.typography.body,
                  color: selected ? theme.colors.primary : theme.colors.textPrimary,
                  fontWeight: selected ? theme.fontWeight.semibold : theme.fontWeight.regular,
                }}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
        {error ? (
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.error }}>{error}</Text>
        ) : null}
      </View>
    );
  }

  if (question.answer_type === 'multi_choice' && question.options) {
    const selectedValues = Array.isArray(value) ? value : [];

    return (
      <View style={{ gap: theme.spacing.sm }}>
        {question.options.map((option) => {
          const selected = selectedValues.includes(option.value);
          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              style={{
                paddingHorizontal: theme.spacing.lg,
                paddingVertical: theme.spacing.md,
                borderRadius: theme.radii.lg,
                borderWidth: 1.5,
                borderColor: selected ? theme.colors.primary : theme.colors.border,
                backgroundColor: selected ? theme.colors.primaryMuted : theme.colors.surface,
              }}
              onPress={() => {
                if (selected) {
                  onChange(selectedValues.filter((v) => v !== option.value));
                } else {
                  onChange([...selectedValues, option.value]);
                }
              }}
            >
              <Text
                style={{
                  ...theme.typography.body,
                  color: selected ? theme.colors.primary : theme.colors.textPrimary,
                  fontWeight: selected ? theme.fontWeight.semibold : theme.fontWeight.regular,
                }}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
        {error ? (
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.error }}>{error}</Text>
        ) : null}
      </View>
    );
  }

  if (question.answer_type === 'text') {
    return (
      <TextArea
        error={error ?? undefined}
        minHeight={120}
        placeholder="Your answer..."
        value={typeof value === 'string' ? value : ''}
        onChangeText={(text) => onChange(text)}
      />
    );
  }

  return (
    <TextInput
      error={error ?? undefined}
      keyboardType={question.answer_type === 'number' ? 'numeric' : 'default'}
      placeholder={question.answer_type === 'date' ? 'YYYY-MM-DD' : 'Your answer...'}
      value={typeof value === 'string' ? value : ''}
      onChangeText={(text) => onChange(text)}
    />
  );
}
