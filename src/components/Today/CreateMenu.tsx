import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { Modal, Pressable, Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

export const CREATE_OPTIONS = [
  { label: 'Task', icon: 'checkbox-outline' as const, color: '#A78BFA', route: '/task/new' },
  { label: 'Project', icon: 'folder-outline' as const, color: '#4ADE80', route: '/(tabs)/projects' },
  { label: 'Habit', icon: 'leaf-outline' as const, color: '#4ADE80', route: '/habit/new' },
  { label: 'Routine', icon: 'repeat-outline' as const, color: '#FBBF24', route: '/(tabs)/more' },
  { label: 'Goal', icon: 'flag-outline' as const, color: '#F472B6', route: '/dream' },
  { label: 'Event', icon: 'calendar-outline' as const, color: '#A78BFA', route: '/(tabs)/calendar' },
  { label: 'Brain Dump', icon: 'cloud-outline' as const, color: '#94A3B8', route: '/quick-capture' },
];

interface CreateMenuProps {
  visible: boolean;
  onClose: () => void;
}

export function CreateMenu({ visible, onClose }: CreateMenuProps) {
  const theme = useTheme();
  const router = useRouter();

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
            padding: theme.spacing.md,
            gap: theme.spacing.xs,
            ...theme.shadows.lg,
          }}
        >
          <Text
            style={{
              ...theme.typography.label,
              color: theme.colors.textSecondary,
              paddingHorizontal: theme.spacing.sm,
              paddingBottom: theme.spacing.xs,
            }}
          >
            CREATE
          </Text>
          {CREATE_OPTIONS.map((option) => (
            <Pressable
              key={option.label}
              onPress={() => {
                onClose();
                router.push(option.route as Href);
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.spacing.md,
                paddingHorizontal: theme.spacing.sm,
                paddingVertical: theme.spacing.sm,
                borderRadius: theme.radii.lg,
              }}
            >
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: theme.colors.backgroundSecondary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons color={option.color} name={option.icon} size={18} />
              </View>
              <Text style={{ ...theme.typography.body, color: theme.colors.textPrimary }}>{option.label}</Text>
            </Pressable>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}
