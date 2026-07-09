import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { ScreenHeader } from '@/components/ScreenHeader/ScreenHeader';
import { useAuth } from '@/hooks/useAuth';
import { useTheme, useThemeControls } from '@/styles/createTheme';

export default function MoreScreen() {
  const theme = useTheme();
  const { colorScheme, toggleColorScheme } = useThemeControls();
  const { user, profile, isConfigured, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const links: { label: string; icon: keyof typeof Ionicons.glyphMap; href: '/dream' | '/design-system' }[] = [
    { label: 'AI Dream Builder', icon: 'sparkles-outline', href: '/dream' },
    { label: 'Design System', icon: 'color-palette-outline', href: '/design-system' },
  ];

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
    }
  }

  const displayName = profile?.display_name || user?.email?.split('@')[0] || 'there';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top']}>
      <ScreenHeader leftIcon={null} rightIcon={null} title="More" />
      <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, gap: theme.spacing.lg, paddingBottom: 100 }}>
        {isConfigured && user ? (
          <View
            style={{
              padding: theme.spacing.lg,
              borderRadius: theme.radii.xl,
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
              gap: theme.spacing.md,
            }}
          >
            <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>ACCOUNT</Text>
            <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>Hi, {displayName}</Text>
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>{user.email}</Text>
            <Button fullWidth label="Sign out" loading={signingOut} variant="outline" onPress={handleSignOut} />
          </View>
        ) : null}

        <View
          style={{
            padding: theme.spacing.lg,
            borderRadius: theme.radii.xl,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
            gap: theme.spacing.md,
          }}
        >
          <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>Appearance</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
              <Ionicons color={theme.colors.primary} name={colorScheme === 'dark' ? 'moon' : 'sunny'} size={22} />
              <Text style={{ ...theme.typography.body, color: theme.colors.textPrimary }}>
                {colorScheme === 'dark' ? 'Dark Mode' : 'Light Mode'}
              </Text>
            </View>
            <Button label="Toggle" size="sm" variant="outline" onPress={toggleColorScheme} />
          </View>
        </View>

        <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>PROTOTYPE SCREENS</Text>
        {links.map((link) => (
          <Link key={link.href} asChild href={link.href}>
            <Pressable
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.spacing.md,
                padding: theme.spacing.lg,
                borderRadius: theme.radii.xl,
                backgroundColor: theme.colors.surface,
                borderWidth: 1,
                borderColor: theme.colors.border,
              }}
            >
              <Ionicons color={theme.colors.primary} name={link.icon} size={22} />
              <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.medium, color: theme.colors.textPrimary, flex: 1 }}>
                {link.label}
              </Text>
              <Ionicons color={theme.colors.textMuted} name="chevron-forward" size={18} />
            </Pressable>
          </Link>
        ))}

        <View
          style={{
            padding: theme.spacing.lg,
            borderRadius: theme.radii.xl,
            backgroundColor: theme.colors.primaryMuted,
            gap: theme.spacing.sm,
          }}
        >
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
            Phase 4 — Supabase auth connected. Prototype screens use mock data. Goals and tasks database coming next.
          </Text>
          <Text style={{ ...theme.typography.caption, fontSize: 10, textTransform: 'none', color: theme.colors.textMuted }}>
            Expo SDK 54
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
