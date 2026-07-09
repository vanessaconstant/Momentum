import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/styles/createTheme';

interface AvatarMenuProps {
  visible: boolean;
  onClose: () => void;
  onOpenMore: () => void;
  onSignOut: () => void;
}

export function AvatarMenu({ visible, onClose, onOpenMore, onSignOut }: AvatarMenuProps) {
  const theme = useTheme();
  const { profile, user } = useAuth();
  const displayName = profile?.display_name || user?.email?.split('@')[0] || 'there';
  const initial = displayName.charAt(0).toUpperCase();

  if (!visible) return null;

  return (
    <Pressable
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        backgroundColor: theme.colors.overlay,
        zIndex: 100,
      }}
      onPress={onClose}
    >
      <Pressable
        onPress={(event) => event.stopPropagation()}
        style={{
          position: 'absolute',
          top: 72,
          right: theme.spacing.lg,
          width: 220,
          borderRadius: theme.radii.xl,
          backgroundColor: theme.colors.surfaceElevated,
          borderWidth: 1,
          borderColor: theme.colors.border,
          overflow: 'hidden',
          ...theme.shadows.lg,
        }}
      >
        <View
          style={{
            padding: theme.spacing.md,
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.border,
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.md,
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: theme.colors.primaryMuted,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.primary }}>
              {initial}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
              {displayName}
            </Text>
            <Text numberOfLines={1} style={{ ...theme.typography.caption, textTransform: 'none', color: theme.colors.textMuted }}>
              {user?.email}
            </Text>
          </View>
        </View>

        <MenuRow icon="person-outline" label="Profile & Settings" onPress={onOpenMore} />
        <MenuRow icon="ellipsis-horizontal" label="More" onPress={onOpenMore} />
        <MenuRow icon="log-out-outline" label="Sign out" onPress={onSignOut} destructive />
      </Pressable>
    </Pressable>
  );
}

function MenuRow({
  icon,
  label,
  onPress,
  destructive = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  destructive?: boolean;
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
        paddingVertical: theme.spacing.md,
      }}
    >
      <Ionicons color={destructive ? theme.colors.error : theme.colors.textSecondary} name={icon} size={18} />
      <Text style={{ ...theme.typography.body, color: destructive ? theme.colors.error : theme.colors.textPrimary }}>
        {label}
      </Text>
    </Pressable>
  );
}
