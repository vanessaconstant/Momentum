import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface ScreenHeaderProps {
  title: string;
  leftIcon?: keyof typeof Ionicons.glyphMap | null;
  rightIcon?: keyof typeof Ionicons.glyphMap | null;
  onLeftPress?: () => void;
  onRightPress?: () => void;
  showNotificationDot?: boolean;
}

export function ScreenHeader({
  title,
  leftIcon = 'menu-outline',
  rightIcon = 'notifications-outline',
  onLeftPress,
  onRightPress,
  showNotificationDot,
}: ScreenHeaderProps) {
  const theme = useTheme();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.md,
        backgroundColor: theme.colors.background,
      }}
    >
      <Pressable
        hitSlop={8}
        style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
        onPress={onLeftPress}
      >
        {leftIcon ? <Ionicons color={theme.colors.textPrimary} name={leftIcon} size={24} /> : null}
      </Pressable>
      <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>{title}</Text>
      <Pressable
        hitSlop={8}
        style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
        onPress={onRightPress}
      >
        {rightIcon ? (
          <View>
            <Ionicons color={theme.colors.textPrimary} name={rightIcon} size={24} />
            {showNotificationDot ? (
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: theme.colors.error,
                }}
              />
            ) : null}
          </View>
        ) : null}
      </Pressable>
    </View>
  );
}
