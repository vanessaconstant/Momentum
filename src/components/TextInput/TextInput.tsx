import { useState } from 'react';
import {
  Text,
  TextInput as RNTextInput,
  TextInputProps as RNTextInputProps,
  View,
} from 'react-native';

import { useTheme } from '@/styles/createTheme';

export type TextInputSize = 'sm' | 'md' | 'lg';

export interface TextInputProps extends RNTextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  size?: TextInputSize;
  disabled?: boolean;
}

export function TextInput({
  label,
  error,
  hint,
  size = 'md',
  disabled = false,
  style,
  onFocus,
  onBlur,
  ...props
}: TextInputProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const sizeConfig = theme.componentSizes.input[size];
  const hasError = !!error;

  return (
    <View style={{ gap: theme.spacing.xs }}>
      {label ? <Text style={{ ...theme.typography.label, color: theme.colors.textPrimary }}>{label}</Text> : null}
      <RNTextInput
        editable={!disabled}
        placeholderTextColor={theme.colors.textMuted}
        style={[
          theme.typography.body,
          {
            height: sizeConfig.height,
            paddingHorizontal: sizeConfig.paddingHorizontal,
            borderWidth: 1.5,
            borderRadius: theme.radii.lg,
            borderColor: hasError ? theme.colors.error : focused ? theme.colors.borderFocus : theme.colors.border,
            backgroundColor: disabled ? theme.colors.disabledBackground : theme.colors.surface,
            color: disabled ? theme.colors.textMuted : theme.colors.textPrimary,
          },
          style,
        ]}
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
