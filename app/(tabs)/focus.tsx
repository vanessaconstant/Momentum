import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { FocusSessionCard } from '@/components/Today/FocusSessionCard';
import { useTheme } from '@/styles/createTheme';

export default function FocusTabScreen() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top']}>
      <View style={{ flex: 1, padding: theme.spacing.lg, gap: theme.spacing.lg, justifyContent: 'center' }}>
        <Text style={{ ...theme.typography.h1, color: theme.colors.textPrimary }}>Focus</Text>
        <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>
          Choose a duration and start a distraction-free focus session.
        </Text>
        <FocusSessionCard onStartFocus={() => router.push('/focus/timer')} />
        <Button label="Start Focus Session" onPress={() => router.push('/focus/timer')} />
      </View>
    </SafeAreaView>
  );
}
