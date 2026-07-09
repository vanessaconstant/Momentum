import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { TextInput } from '@/components/TextInput';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/styles/createTheme';

export default function SignUpScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { signUp } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleSignUp() {
    setError(null);
    setSuccessMessage(null);

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    const { data, error: signUpError } = await signUp({
      email: email.trim(),
      password,
      displayName: displayName.trim() || undefined,
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    if (data.session) {
      router.replace('/(tabs)/today');
      return;
    }

    setSuccessMessage('Check your email to confirm your account, then sign in.');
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
            <Text style={{ ...theme.typography.h1, color: theme.colors.textPrimary }}>Create your account</Text>
            <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>
              Let&apos;s get you started. Your plan begins with a single step.
            </Text>
          </View>

          <View style={{ gap: theme.spacing.lg }}>
            <TextInput label="Display name" placeholder="Vanessa" value={displayName} onChangeText={setDisplayName} />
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
              placeholder="At least 6 characters"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          {error ? <Text style={{ ...theme.typography.bodySmall, color: theme.colors.error }}>{error}</Text> : null}
          {successMessage ? (
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.success }}>{successMessage}</Text>
          ) : null}

          <Button fullWidth label="Create account" loading={loading} onPress={handleSignUp} />

          <View style={{ gap: theme.spacing.md }}>
            <Button disabled fullWidth label="Continue with Apple" variant="outline" />
            <Button disabled fullWidth label="Continue with Google" variant="outline" />
            <Text style={{ ...theme.typography.caption, fontSize: 10, textTransform: 'none', color: theme.colors.textMuted, textAlign: 'center' }}>
              Apple and Google sign-in coming soon
            </Text>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: theme.spacing.xs }}>
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>Already have an account?</Text>
            <Link href="/(auth)/sign-in">
              <Text style={{ ...theme.typography.bodySmall, color: theme.colors.primary, fontWeight: theme.fontWeight.semibold }}>
                Sign in
              </Text>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
