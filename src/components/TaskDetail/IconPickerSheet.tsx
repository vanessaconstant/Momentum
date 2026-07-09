import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, Text, View } from 'react-native';

import { TaskCategoryPicker } from '@/components/TaskIcon';
import type { TaskCategory } from '@/lib/taskIconMap';
import { useTheme } from '@/styles/createTheme';

interface IconPickerSheetProps {
  visible: boolean;
  title: string;
  projectTitle?: string | null;
  selectedCategory: TaskCategory;
  onSelect: (category: TaskCategory) => void;
  onClose: () => void;
}

export function IconPickerSheet({
  visible,
  title,
  projectTitle,
  selectedCategory,
  onSelect,
  onClose,
}: IconPickerSheetProps) {
  const theme = useTheme();

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: theme.colors.overlay, justifyContent: 'flex-end' }} onPress={onClose}>
        <Pressable
          onPress={(event) => event.stopPropagation()}
          style={{
            maxHeight: '85%',
            backgroundColor: theme.colors.background,
            borderTopLeftRadius: theme.radii['2xl'],
            borderTopRightRadius: theme.radii['2xl'],
            padding: theme.spacing.lg,
            gap: theme.spacing.md,
            borderTopWidth: 1,
            borderColor: theme.colors.border,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>Task icon</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons color={theme.colors.textMuted} name="close" size={22} />
            </Pressable>
          </View>
          <TaskCategoryPicker
            selectedCategory={selectedCategory}
            title={title}
            projectTitle={projectTitle}
            onSelect={(category) => {
              onSelect(category);
              onClose();
            }}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
