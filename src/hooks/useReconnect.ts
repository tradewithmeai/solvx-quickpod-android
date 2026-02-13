import { useEffect } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { usePodStore } from '../stores/podStore';
import { useAuthStore } from '../stores/authStore';
import { getPodStatus } from '../services/runpodApi';
import { deletePod } from '../services/runpodApi';
import { checkModelReady } from '../services/vllmApi';

/**
 * On app start, checks if there's a saved pod that's still running.
 * Offers to reconnect or terminate.
 */
export function useReconnect() {
  const podId = usePodStore((s) => s.podId);
  const status = usePodStore((s) => s.status);
  const setStatus = usePodStore((s) => s.setStatus);
  const clearPod = usePodStore((s) => s.clearPod);
  const apiKey = useAuthStore((s) => s.runpodApiKey);
  const vllmKey = useAuthStore((s) => s.vllmApiKey);
  const onboardingComplete = useAuthStore((s) => s.onboardingComplete);

  useEffect(() => {
    if (!onboardingComplete || !podId || !apiKey) return;
    // Only check if the stored status suggests the pod might still be alive
    if (status === 'idle' || status === 'terminated') return;

    const check = async () => {
      const info = await getPodStatus(apiKey, podId);

      if (!info || info.desiredStatus !== 'RUNNING') {
        // Pod is gone
        clearPod();
        return;
      }

      // Pod is running - ask user what to do
      Alert.alert(
        'Running Pod Detected',
        'You have a running GPU pod. Would you like to reconnect or terminate it?',
        [
          {
            text: 'Terminate',
            style: 'destructive',
            onPress: async () => {
              await deletePod(apiKey, podId);
              clearPod();
              router.replace('/gpu-select');
            },
          },
          {
            text: 'Reconnect',
            onPress: async () => {
              // Check if model is ready
              const ready = await checkModelReady(podId, vllmKey);
              if (ready) {
                setStatus('ready');
                router.replace('/chat');
              } else {
                setStatus('loading_model');
                router.replace('/pod-launch');
              }
            },
          },
        ],
      );
    };

    check();
  }, []);
}
