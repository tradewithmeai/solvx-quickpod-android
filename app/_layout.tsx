import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../src/constants/theme';
import { usePodHealth } from '../src/hooks/usePodHealth';
import { useAppLifecycle } from '../src/hooks/useAppLifecycle';
import { useReconnect } from '../src/hooks/useReconnect';

export default function RootLayout() {
  usePodHealth();
  useAppLifecycle();
  useReconnect();

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'fade',
        }}
      />
    </>
  );
}
