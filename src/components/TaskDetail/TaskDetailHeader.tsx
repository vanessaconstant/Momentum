import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface TaskDetailHeaderProps {
  title: string;
  saving?: boolean;
  onBack: () => void;
  onSave: () => void;
  onOverflow: () => void;
}

export function TaskDetailHeader({ title, saving, onBack, onSave, onOverflow }: TaskDetailHeaderProps) {
  const theme = useTheme();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.sm,
        gap: theme.spacing.sm,
      }}
    >
      <Pressable
        accessibilityLabel="Go back"
        hitSlop={10}
        onPress={onBack}
        style={{
          width: 40,
          height: 40,
          borderRadius: theme.radii.lg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons color={theme.colors.textPrimary} name="chevron-back" size={24} />
      </Pressable>

      <Text
        numberOfLines={1}
        style={{
          flex: 1,
          ...theme.typography.body,
          fontWeight: theme.fontWeight.semibold,
          color: theme.colors.textPrimary,
          textAlign: 'center',
        }}
      >
        {title}
      </Text>

      <Pressable
        accessibilityLabel="More options"
        hitSlop={10}
        onPress={onOverflow}
        style={{
          width: 40,
          height: 40,
          borderRadius: theme.radii.lg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons color={theme.colors.textPrimary} name="ellipsis-horizontal" size={20} />
      </Pressable>

      <Pressable
        accessibilityLabel="Save task"
        hitSlop={10}
        onPress={onSave}
        disabled={saving}
        style={{
          width: 40,
          height: 40,
          borderRadius: theme.radii.full,
          backgroundColor: theme.colors.primary,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: saving ? 0.7 : 1,
        }}
      >
        {saving ? (
          <ActivityIndicator color={theme.colors.textOnPrimary} size="small" />
        ) : (
          <Ionicons color={theme.colors.textOnPrimary} name="checkmark" size={20} />
        )}
      </Pressable>
    </View>
  );
}

export function showTaskOverflowMenu(options: {
  onDuplicate: () => void;
  onMove: () => void;
  onConvert: () => void;
  onArchive: () => void;
  onDelete: () => void;
}) {
  Alert.alert('Task options', undefined, [
    { text: 'Duplicate Task', onPress: options.onDuplicate },
    { text: 'Move Task', onPress: options.onMove },
    { text: 'Convert to Project', onPress: options.onConvert },
    { text: 'Archive', onPress: options.onArchive },
    { text: 'Delete', style: 'destructive', onPress: options.onDelete },
    { text: 'Cancel', style: 'cancel' },
  ]);
}
