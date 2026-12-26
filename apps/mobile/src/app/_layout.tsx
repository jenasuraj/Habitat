import '../../global.css';
import { Stack } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { SettingsProvider } from '@/context/SettingsContext';  

function RootNavigator() {
  const { token, isLoading } = useAuth();

  // While the saved token is being checked, show a spinner instead of
  // flashing the login screen.
  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-900">
        <ActivityIndicator size="large" color="#fbbf24" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Logged in: the app */}
      <Stack.Protected guard={!!token}>
        <Stack.Screen name="index" />
        <Stack.Screen name="todos" />
      </Stack.Protected>

      {/* Logged out: only login */}
      <Stack.Protected guard={!token}>
        <Stack.Screen name="login" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <RootNavigator />
      </SettingsProvider>
    </AuthProvider>
  );
}