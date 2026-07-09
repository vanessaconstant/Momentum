import { useRouter, useSegments } from 'expo-router';
import { ReactNode, useEffect } from 'react';

import { AuthLoadingScreen } from '@/components/AuthLoadingScreen/AuthLoadingScreen';
import { useAuth } from '@/providers/AuthProvider';

interface AuthGateProps {
  children: ReactNode;
}

/**
 * Redirects unauthenticated users to auth screens and
 * authenticated users away from auth screens.
 */
export function AuthGate({ children }: AuthGateProps) {
  const { session, isLoading, isConfigured } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isConfigured) {
      // Allow prototype access when Supabase is not configured (local dev without .env)
      if (inAuthGroup) router.replace('/(tabs)/today');
      return;
    }

    if (!session && !inAuthGroup) {
      router.replace('/(auth)/welcome');
    } else if (session && inAuthGroup) {
      router.replace('/(tabs)/today');
    }
  }, [session, isLoading, isConfigured, segments, router]);

  if (isLoading && isConfigured) {
    return <AuthLoadingScreen />;
  }

  return <>{children}</>;
}
