import { Redirect } from 'expo-router';

import { AuthLoadingScreen } from '@/components/AuthLoadingScreen/AuthLoadingScreen';
import { useAuth } from '@/providers/AuthProvider';

export default function Index() {
  const { session, isLoading, isConfigured } = useAuth();

  if (isLoading && isConfigured) {
    return <AuthLoadingScreen />;
  }

  if (!isConfigured || session) {
    return <Redirect href="/(tabs)/today" />;
  }

  return <Redirect href="/(auth)/welcome" />;
}
