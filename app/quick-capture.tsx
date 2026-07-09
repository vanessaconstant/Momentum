import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { useTheme } from '@/styles/createTheme';

export default function QuickCaptureScreen() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ flex: 1, padding: theme.spacing['2xl'], justifyContent: 'center', gap: theme.spacing.xl }}>
        <Text style={{ ...theme.typography.h1, color: theme.colors.textPrimary }}>Quick Capture</Text>
        <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>
          Capture tasks, notes, and ideas in one place. This flow is coming soon.
        </Text>
        <Button label="Back to Today" onPress={() => router.back()} />
      </View>
    </SafeAreaView>
  );
}
