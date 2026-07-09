import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface FocusTimerHeaderProps {
  onBack: () => void;
  onMenuPress: () => void;
}

export function FocusTimerHeader({ onBack, onMenuPress }: FocusTimerHeaderProps) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <HeaderIconButton icon="chevron-back" onPress={onBack} />
      <HeaderIconButton icon="ellipsis-horizontal" onPress={onMenuPress} />
    </View>
  );
}

function HeaderIconButton({
  icon,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) {
  const theme = useTheme();

  return (
    <Pressable
      hitSlop={8}
      onPress={onPress}
      style={{
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        alignItems: 'center',
        justifyContent: 'center',
        ...theme.shadows.sm,
      }}
    >
      <Ionicons color={theme.colors.textPrimary} name={icon} size={18} />
    </Pressable>
  );
}
