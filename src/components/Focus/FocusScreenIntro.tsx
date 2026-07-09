import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

export function FocusScreenIntro() {
  const theme = useTheme();

  return (
    <View style={{ alignItems: 'center', gap: theme.spacing.sm, paddingHorizontal: theme.spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
        <Ionicons color={theme.colors.primary} name="locate-outline" size={14} />
        <Text style={{ ...theme.typography.label, color: theme.colors.primary }}>FOCUS SESSION</Text>
      </View>
      <Text style={{ ...theme.typography.h2, color: theme.colors.textPrimary, textAlign: 'center' }}>
        Deep work time 🧠
      </Text>
      <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary, textAlign: 'center' }}>
        Eliminate distractions and get things done.
      </Text>
    </View>
  );
}
