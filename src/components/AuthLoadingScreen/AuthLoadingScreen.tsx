import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/styles/createTheme';

export function AuthLoadingScreen() {
  const theme = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: theme.spacing.lg }}>
        <Text style={{ ...theme.typography.h2, color: theme.colors.primary }}>Momentum</Text>
        <ActivityIndicator color={theme.colors.primary} size="large" />
        <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>Restoring your session…</Text>
      </View>
    </SafeAreaView>
  );
}
