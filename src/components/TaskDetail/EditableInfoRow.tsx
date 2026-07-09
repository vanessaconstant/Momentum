import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface EditableInfoRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconBackground: string;
  iconColor: string;
  title: string;
  value?: string | null;
  valueNode?: ReactNode;
  onPress?: () => void;
}

export function EditableInfoRow({
  icon,
  iconBackground,
  iconColor,
  title,
  value,
  valueNode,
  onPress,
}: EditableInfoRowProps) {
  const theme = useTheme();

  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.md,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: theme.radii.md,
          backgroundColor: iconBackground,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons color={iconColor} name={icon} size={18} />
      </View>

      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>{title}</Text>
        {valueNode ?? (
          <Text style={{ ...theme.typography.body, color: theme.colors.textPrimary }}>{value ?? 'Not set'}</Text>
        )}
      </View>

      {onPress ? <Ionicons color={theme.colors.textMuted} name="chevron-forward" size={18} /> : null}
    </Pressable>
  );
}

export function DetailCard({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <View
      style={{
        marginHorizontal: theme.spacing.lg,
        borderRadius: theme.radii.xl,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        overflow: 'hidden',
      }}
    >
      {children}
    </View>
  );
}

export function DetailDivider() {
  const theme = useTheme();
  return <View style={{ height: 1, backgroundColor: theme.colors.border, marginLeft: 68 }} />;
}
