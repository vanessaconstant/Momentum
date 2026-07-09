import { Link } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { useTheme } from '@/styles/createTheme';

export default function WelcomeScreen() {
  const theme = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ flex: 1, padding: theme.spacing['2xl'], justifyContent: 'center', gap: theme.spacing['3xl'] }}>
        <View style={{ alignItems: 'center', gap: theme.spacing.md }}>
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: theme.radii['2xl'],
              backgroundColor: theme.colors.primary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ ...theme.typography.h1, color: theme.colors.textOnPrimary }}>M</Text>
          </View>
          <Text style={{ ...theme.typography.h1, color: theme.colors.textPrimary, textAlign: 'center' }}>
            Welcome to Momentum
          </Text>
          <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary, textAlign: 'center' }}>
            The AI planning coach that turns your dreams into daily progress — one clear step at a time.
          </Text>
        </View>

        <View style={{ gap: theme.spacing.md }}>
          <Link asChild href="/(auth)/sign-up">
            <Button fullWidth label="Get Started" />
          </Link>
          <Link asChild href="/(auth)/sign-in">
            <Button fullWidth label="I already have an account" variant="ghost" />
          </Link>
        </View>
      </View>
    </SafeAreaView>
  );
}
