import { useEffect } from 'react';
import { router } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useAuthStore } from '../src/stores/authStore';
import { usePodStore } from '../src/stores/podStore';
import { colors } from '../src/constants/theme';

export default function Index() {
  const onboardingComplete = useAuthStore((s) => s.onboardingComplete);
  const podId = usePodStore((s) => s.podId);
  const podStatus = usePodStore((s) => s.status);

  useEffect(() => {
    // Small delay to let stores hydrate from AsyncStorage
    const timer = setTimeout(() => {
      if (!onboardingComplete) {
        router.replace('/onboarding/welcome');
      } else if (podId && (podStatus === 'ready' || podStatus === 'running' || podStatus === 'loading_model')) {
        router.replace('/chat');
      } else {
        router.replace('/gpu-select');
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [onboardingComplete, podId, podStatus]);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg }}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}
