import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface ProjectPickerProps {
  projectName: string | null;
  onPress: () => void;
}

export function ProjectPicker({ projectName, onPress }: ProjectPickerProps) {
  const theme = useTheme();

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>PROJECT (OPTIONAL)</Text>
      <Pressable
        onPress={onPress}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.md,
          padding: theme.spacing.lg,
          borderRadius: theme.radii.xl,
          backgroundColor: theme.colors.surface,
          borderWidth: 1,
          borderColor: theme.colors.border,
        }}
      >
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: theme.radii.md,
            backgroundColor: theme.colors.backgroundSecondary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons color={theme.colors.textMuted} name="folder-outline" size={18} />
        </View>
        <Text
          style={{
            flex: 1,
            ...theme.typography.body,
            color: projectName ? theme.colors.textPrimary : theme.colors.textMuted,
          }}
        >
          {projectName ?? 'Select a project'}
        </Text>
        <Ionicons color={theme.colors.textMuted} name="chevron-forward" size={18} />
      </Pressable>
    </View>
  );
}
