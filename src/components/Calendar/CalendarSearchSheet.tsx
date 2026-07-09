import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface CalendarSearchSheetProps {
  visible: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onClose: () => void;
}

export function CalendarSearchSheet({ visible, query, onQueryChange, onClose }: CalendarSearchSheetProps) {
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
          <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>Search calendar</Text>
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
              style={{
                flex: 1,
                ...theme.typography.body,
                color: theme.colors.textPrimary,
                paddingVertical: theme.spacing.md,
              }}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
