import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AuthGate } from '@/components/AuthGate/AuthGate';
import { RescheduleHost } from '@/components/Reschedule/RescheduleHost';
import { AuthProvider } from '@/providers/AuthProvider';
import { QueryProvider } from '@/providers/QueryProvider';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { useTheme } from '@/styles/createTheme';

function RootStack() {
  const theme = useTheme();

  return (
    <>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.background } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="project/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="goal/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="routine/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="habit/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="habit/new" options={{ presentation: 'card' }} />
        <Stack.Screen name="habit/edit/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="calendar/item/[type]/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="focus/timer" options={{ presentation: 'card' }} />
        <Stack.Screen name="tasks/group/[group]" options={{ presentation: 'card' }} />
        <Stack.Screen name="task/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="task/edit/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="task/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="quick-capture" options={{ presentation: 'modal' }} />
        <Stack.Screen name="dream" options={{ presentation: 'card' }} />
        <Stack.Screen name="design-system" />
      </Stack>
      <RescheduleHost />
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <QueryProvider>
        <AuthProvider>
          <AuthGate>
            <RootStack />
          </AuthGate>
        </AuthProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}
