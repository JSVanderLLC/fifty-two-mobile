import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider } from '@/lib/store';
import { useTheme } from '@/theme';

function Shell() {
  const t = useTheme();
  return (
    <>
        <StatusBar style={t.dark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.page } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="habit" options={{ presentation: 'modal' }} />
          <Stack.Screen name="write" options={{ presentation: 'modal' }} />
          <Stack.Screen name="you" options={{ presentation: 'modal' }} />
        </Stack>
    </>
  );
}

export default function Root() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StoreProvider>
          <Shell />
        </StoreProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
