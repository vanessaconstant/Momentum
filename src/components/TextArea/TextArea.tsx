import { useState } from 'react';
import { Text, TextInput as RNTextInput, TextInputProps as RNTextInputProps, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

export interface TextAreaProps extends RNTextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
  minHeight?: number;
}

export function TextArea({
  label,
  error,
  hint,
  disabled = false,
  minHeight = 100,
  style,
  onFocus,
  onBlur,
  ...props
}: TextAreaProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const hasError = !!error;

  return (
    <View style={{ gap: theme.spacing.xs }}>
      {label ? <Text style={{ ...theme.typography.label, color: theme.colors.textPrimary }}>{label}</Text> : null}
      <RNTextInput
        editable={!disabled}
        multiline
        placeholderTextColor={theme.colors.textMuted}
        style={[
          theme.typography.body,
          {
            minHeight,
            borderWidth: 1.5,
            borderRadius: theme.radii.lg,
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.md,
            borderColor: hasError ? theme.colors.error : focused ? theme.colors.borderFocus : theme.colors.border,
            backgroundColor: disabled ? theme.colors.disabledBackground : theme.colors.surface,
            color: disabled ? theme.colors.textMuted : theme.colors.textPrimary,
          },
          style,
        ]}
        textAlignVertical="top"
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        {...props}
      />
      {error ? <Text style={{ ...theme.typography.bodySmall, color: theme.colors.error }}>{error}</Text> : null}
      {!error && hint ? <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>{hint}</Text> : null}
    </View>
  );
}
