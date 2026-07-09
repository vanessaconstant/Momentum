import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { TextInput } from '@/components/TextInput';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/styles/createTheme';

export default function SignInScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSignIn() {
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);
    const { error: signInError } = await signIn({ email: email.trim(), password });
    setLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    router.replace('/(tabs)/today');
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, padding: theme.spacing['2xl'], gap: theme.spacing['2xl'] }}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable hitSlop={8} onPress={() => router.back()}>
            <Ionicons color={theme.colors.textPrimary} name="arrow-back" size={24} />
          </Pressable>

          <View style={{ gap: theme.spacing.sm }}>
            <Text style={{ ...theme.typography.h1, color: theme.colors.textPrimary }}>Welcome back</Text>
            <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>
              Pick up where you left off. Your plan is waiting.
            </Text>
          </View>

          <View style={{ gap: theme.spacing.lg }}>
            <TextInput
              autoCapitalize="none"
              keyboardType="email-address"
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
            />
            <TextInput
              label="Password"
              placeholder="Your password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          {error ? <Text style={{ ...theme.typography.bodySmall, color: theme.colors.error }}>{error}</Text> : null}

          <Button fullWidth label="Sign in" loading={loading} onPress={handleSignIn} />

          <View style={{ gap: theme.spacing.md }}>
            <Button disabled fullWidth label="Continue with Apple" variant="outline" />
            <Button disabled fullWidth label="Continue with Google" variant="outline" />
            <Text style={{ ...theme.typography.caption, fontSize: 10, textTransform: 'none', color: theme.colors.textMuted, textAlign: 'center' }}>
              Apple and Google sign-in coming soon
            </Text>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: theme.spacing.xs }}>
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>New here?</Text>
            <Link href="/(auth)/sign-up">
              <Text style={{ ...theme.typography.bodySmall, color: theme.colors.primary, fontWeight: theme.fontWeight.semibold }}>
                Create an account
              </Text>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
