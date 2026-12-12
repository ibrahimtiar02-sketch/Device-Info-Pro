import React, { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DeviceInfoProNative } from '@modules/device-info';
import { cleanupExpiredRecords, getDatabase } from '@/database/client';
import { useSettingsStore } from '@/features/settings/settingsStore';
import { useAppTheme } from '@/hooks/useAppTheme';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 2000,
    },
  },
});

export default function RootLayout() {
  const hydrate = useSettingsStore((s) => s.hydrate);
  const retentionDays = useSettingsStore((s) => s.retentionDays);
  const { theme } = useAppTheme();

  useEffect(() => {
    async function bootstrap() {
      await getDatabase();
      await hydrate();
      await cleanupExpiredRecords(retentionDays);
    }
    void bootstrap();
  }, [hydrate, retentionDays]);

  // Battery optimization: pause React Query polling & stop active sensors when app goes to background
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status: AppStateStatus) => {
      focusManager.setFocused(status === 'active');
      if (status !== 'active') {
        try {
          DeviceInfoProNative.stopSensorStream();
        } catch {
          // Ignore if module not initialized
        }
      }
    });
    return () => subscription.remove();
  }, []);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: theme.colors.surface },
            headerTintColor: theme.colors.textPrimary,
            contentStyle: { backgroundColor: theme.colors.background },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="settings" options={{ title: 'Settings' }} />
          <Stack.Screen name="search" options={{ title: 'Global Search' }} />
          <Stack.Screen name="favorites" options={{ title: 'Favorites' }} />
          <Stack.Screen name="monitoring" options={{ title: 'Live Monitoring Center' }} />
          <Stack.Screen name="about" options={{ title: 'About & Developer' }} />
          <Stack.Screen name="privacy" options={{ title: 'Privacy Policy' }} />
          <Stack.Screen name="permissions" options={{ title: 'Permissions Manager' }} />
        </Stack>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
