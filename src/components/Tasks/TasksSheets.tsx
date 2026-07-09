import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

export type TaskSortOption = 'dueDate' | 'priority' | 'title' | 'created';

interface TasksSearchSheetProps {
  visible: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onClose: () => void;
}

export function TasksSearchSheet({ visible, query, onQueryChange, onClose }: TasksSearchSheetProps) {
  const theme = useTheme();

  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: theme.colors.overlay }} onPress={onClose}>
        <Pressable
          onPress={(event) => event.stopPropagation()}
          style={{
            marginTop: 80,
            marginHorizontal: theme.spacing.lg,
            borderRadius: theme.radii['2xl'],
            backgroundColor: theme.colors.surfaceElevated,
            borderWidth: 1,
            borderColor: theme.colors.border,
            padding: theme.spacing.lg,
            gap: theme.spacing.md,
          }}
        >
          <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>Search tasks</Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: theme.spacing.sm,
              borderRadius: theme.radii.lg,
              backgroundColor: theme.colors.backgroundSecondary,
              borderWidth: 1,
              borderColor: theme.colors.border,
              paddingHorizontal: theme.spacing.md,
            }}
          >
            <Ionicons color={theme.colors.textMuted} name="search-outline" size={18} />
            <TextInput
              autoFocus
              placeholder="Search by title or project"
              placeholderTextColor={theme.colors.textMuted}
              value={query}
              onChangeText={onQueryChange}
              style={{ flex: 1, ...theme.typography.body, color: theme.colors.textPrimary, paddingVertical: theme.spacing.md }}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

interface TasksFilterSheetProps {
  visible: boolean;
  sortBy: TaskSortOption;
  onSortChange: (value: TaskSortOption) => void;
  onClose: () => void;
}

const SORT_OPTIONS: { value: TaskSortOption; label: string }[] = [
  { value: 'dueDate', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'Title' },
  { value: 'created', label: 'Recently added' },
];

export function TasksFilterSheet({ visible, sortBy, onSortChange, onClose }: TasksFilterSheetProps) {
  const theme = useTheme();

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: theme.colors.overlay }} onPress={onClose}>
        <View
          style={{
            position: 'absolute',
            left: theme.spacing.lg,
            right: theme.spacing.lg,
            bottom: 120,
            borderRadius: theme.radii['2xl'],
            backgroundColor: theme.colors.surfaceElevated,
            borderWidth: 1,
            borderColor: theme.colors.border,
            padding: theme.spacing.lg,
            gap: theme.spacing.sm,
          }}
        >
          <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>SORT BY</Text>
          {SORT_OPTIONS.map((option) => {
            const selected = sortBy === option.value;
            return (
              <Pressable
                key={option.value}
                onPress={() => {
                  onSortChange(option.value);
                  onClose();
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: theme.spacing.sm,
                  paddingHorizontal: theme.spacing.sm,
                  borderRadius: theme.radii.lg,
                  backgroundColor: selected ? theme.colors.primaryMuted : theme.colors.transparent,
                }}
              >
                <Text style={{ ...theme.typography.body, color: theme.colors.textPrimary }}>{option.label}</Text>
                {selected ? <Ionicons color={theme.colors.primary} name="checkmark" size={18} /> : null}
              </Pressable>
            );
          })}
        </View>
      </Pressable>
    </Modal>
  );
}

interface TasksMoreSheetProps {
  visible: boolean;
  onClose: () => void;
  onShowCompletedPress?: () => void;
}

export function TasksMoreSheet({ visible, onClose, onShowCompletedPress }: TasksMoreSheetProps) {
  const theme = useTheme();

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: theme.colors.overlay }} onPress={onClose}>
        <View
          style={{
            position: 'absolute',
            top: 100,
            right: theme.spacing.lg,
            minWidth: 220,
            borderRadius: theme.radii.xl,
            backgroundColor: theme.colors.surfaceElevated,
            borderWidth: 1,
            borderColor: theme.colors.border,
            padding: theme.spacing.sm,
            ...theme.shadows.lg,
          }}
        >
          <MenuRow icon="checkmark-done-outline" label="Show completed" onPress={onShowCompletedPress} />
          <MenuRow icon="settings-outline" label="Task settings" onPress={onClose} />
        </View>
      </Pressable>
    </Modal>
  );
}

function MenuRow({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress?: () => void;
}) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.sm,
        borderRadius: theme.radii.lg,
      }}
    >
      <Ionicons color={theme.colors.textSecondary} name={icon} size={18} />
      <Text style={{ ...theme.typography.body, color: theme.colors.textPrimary }}>{label}</Text>
    </Pressable>
  );
}
