import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface CreateTaskHeaderProps {
  canSave: boolean;
  saving?: boolean;
  onClose: () => void;
  onSave: () => void;
}

export function CreateTaskHeader({ canSave, saving = false, onClose, onSave }: CreateTaskHeaderProps) {
  const theme = useTheme();

  return (
    <View style={{ gap: theme.spacing.md, paddingHorizontal: theme.spacing.lg, paddingTop: theme.spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.md }}>
        <Pressable
          onPress={onClose}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons color={theme.colors.textPrimary} name="close" size={20} />
        </Pressable>

        <View style={{ flex: 1, gap: 4, paddingTop: 2 }}>
          <Text style={{ ...theme.typography.h2, color: theme.colors.textPrimary }}>Create Task</Text>
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
            Add the details below. You can always edit later.
          </Text>
        </View>

        <Pressable
          disabled={!canSave || saving}
          onPress={onSave}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.xs,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.sm,
            borderRadius: theme.radii.lg,
            backgroundColor: theme.colors.primary,
            opacity: !canSave || saving ? 0.45 : 1,
          }}
        >
          <Ionicons color={theme.colors.textOnPrimary} name="checkmark" size={16} />
          <Text style={{ ...theme.typography.buttonSmall, color: theme.colors.textOnPrimary }}>Save</Text>
        </Pressable>
      </View>
    </View>
  );
}
