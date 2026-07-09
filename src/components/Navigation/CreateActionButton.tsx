import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface CreateActionButtonProps {
  onPress: () => void;
}

export function CreateActionButton({ onPress }: CreateActionButtonProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={{
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: theme.colors.fabBackground,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: -20,
        borderWidth: 4,
        borderColor: theme.colors.surfaceElevated,
        shadowColor: theme.colors.primary,
        shadowOpacity: 0.35,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 8,
      }}
    >
      <Ionicons color={theme.colors.textOnPrimary} name="add" size={28} />
    </Pressable>
  );
}
