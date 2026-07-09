import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface TasksHeaderProps {
  onSearchPress?: () => void;
  onFilterPress?: () => void;
  onMorePress?: () => void;
  showMoreDot?: boolean;
}

export function TasksHeader({
  onSearchPress,
  onFilterPress,
  onMorePress,
  showMoreDot = false,
}: TasksHeaderProps) {
  const theme = useTheme();

  return (
    <View style={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ ...theme.typography.h1, color: theme.colors.textPrimary }}>Tasks</Text>
          <Text style={{ ...theme.typography.body, color: theme.colors.textMuted }}>
            All your tasks, organized by when.
          </Text>
        </View>

        <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
          <HeaderIconButton icon="search-outline" onPress={onSearchPress} />
          <HeaderIconButton icon="funnel-outline" onPress={onFilterPress} />
          <HeaderIconButton icon="ellipsis-horizontal" onPress={onMorePress} showDot={showMoreDot} />
        </View>
      </View>
    </View>
  );
}

function HeaderIconButton({
  icon,
  onPress,
  showDot = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  showDot?: boolean;
}) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={{
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: theme.colors.backgroundSecondary,
        borderWidth: 1,
        borderColor: theme.colors.border,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ionicons color={theme.colors.textPrimary} name={icon} size={20} />
      {showDot ? (
        <View
          style={{
            position: 'absolute',
            top: 9,
            right: 9,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: theme.colors.primary,
          }}
        />
      ) : null}
    </Pressable>
  );
}
