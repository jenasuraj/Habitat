import '../../global.css';
import { Stack, usePathname } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import HabitReminders from '@/components/HabitReminders';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { HabitsProvider } from '@/context/HabitsContext';

function RootNavigator() {
  const { token, isLoading, revalidate } = useAuth();
  const pathname = usePathname();

  // Re-check the token with the API (GET /auth/me) on every page change.
  // A rejected token clears the session, and Stack.Protected sends the user to login.
  useEffect(() => {
    if (!isLoading && token) revalidate();
    // Only page changes should trigger this, not token/loading updates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // While the saved token is being checked, show a spinner instead of
  // flashing the login screen.
  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-900">
        <ActivityIndicator size="large" color="#fbbf24" />
      </View>
    );
  }

  // key: a new login starts with an empty habit list, never the previous user's
  return (
    <HabitsProvider key={token ?? 'signed-out'}>
      {/* Reminders are phone-only, and only for a signed-in user */}
      {token && Platform.OS !== 'web' ? <HabitReminders /> : null}
      <Stack screenOptions={{ headerShown: false }}>
        {/* Logged in: the app */}
        <Stack.Protected guard={!!token}>
          <Stack.Screen name="index" />
          <Stack.Screen name="todos" />
        </Stack.Protected>

        {/* Logged out: only login and register */}
        <Stack.Protected guard={!token}>
          <Stack.Screen name="login" />
          <Stack.Screen name="register" />
        </Stack.Protected>
      </Stack>
    </HabitsProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}