import { Ionicons } from '@expo/vector-icons';
import { Pressable, PressableProps, Text, View, ViewStyle } from 'react-native';

import { useTheme } from '@/styles/createTheme';

export interface TaskCheckboxProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  checked?: boolean;
  disabled?: boolean;
  containerStyle?: ViewStyle;
}

export function TaskCheckbox({
  label,
  checked = false,
  disabled = false,
  containerStyle,
  ...props
}: TaskCheckboxProps) {
  const theme = useTheme();
  const boxSize = theme.componentSizes.checkbox.size;

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
          opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
        },
        containerStyle,
      ]}
      {...props}
    >
      <View
        style={{
          width: boxSize,
          height: boxSize,
          borderRadius: theme.radii.sm,
          borderWidth: 2,
          alignItems: 'center',
          justifyContent: 'center',
          borderColor: checked ? theme.colors.checkboxChecked : theme.colors.checkboxUnchecked,
          backgroundColor: checked ? theme.colors.checkboxChecked : theme.colors.transparent,
        }}
      >
        {checked ? (
          <Ionicons color={theme.colors.textOnPrimary} name="checkmark" size={boxSize - 6} />
        ) : null}
      </View>
      {label ? (
        <Text
          style={{
            ...theme.typography.body,
            color: disabled || checked ? theme.colors.textMuted : theme.colors.textPrimary,
            textDecorationLine: checked ? 'line-through' : 'none',
            flex: 1,
          }}
        >
          {label}
        </Text>
      ) : null}
    </Pressable>
  );
}
