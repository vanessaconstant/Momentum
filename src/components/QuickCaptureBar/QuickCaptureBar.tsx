import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface QuickCaptureBarProps {
  onPress?: () => void;
}

export function QuickCaptureBar({ onPress }: QuickCaptureBarProps) {
  const theme = useTheme();

  return (
    <Pressable
      style={{
        marginHorizontal: theme.spacing.lg,
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.md,
        borderRadius: theme.radii['2xl'],
        backgroundColor: theme.colors.quickCapture,
        ...theme.shadows.md,
      }}
      onPress={onPress}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 16,
          backgroundColor: 'rgba(255,255,255,0.2)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons color={theme.colors.textOnPrimary} name="add" size={20} />
      </View>
      <Text style={{ ...theme.typography.body, color: theme.colors.textOnPrimary, flex: 1 }}>
        Quick Capture — Note, task, idea, or anything...
      </Text>
    </Pressable>
  );
}
