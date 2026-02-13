import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { usePodStore } from '../stores/podStore';
import { useAuthStore } from '../stores/authStore';
import { deletePod } from '../services/runpodApi';

/**
 * Terminates the active pod when the app goes to background.
 * Mirrors the Python CLI's atexit + SetConsoleCtrlHandler behaviour.
 * The server-side idle watchdog is the backup safety net.
 */
export function useAppLifecycle() {
  const podId = usePodStore((s) => s.podId);
  const clearPod = usePodStore((s) => s.clearPod);
  const apiKey = useAuthStore((s) => s.runpodApiKey);
  const appStateRef = useRef(AppState.currentState);

  useEffect(() => {
    const sub = AppState.addEventListener('change', async (next: AppStateStatus) => {
      const prev = appStateRef.current;
      appStateRef.current = next;

      // App went to background or was terminated
      if (prev === 'active' && (next === 'background' || next === 'inactive')) {
        if (podId && apiKey) {
          await deletePod(apiKey, podId);
          clearPod();
        }
      }
    });

    return () => sub.remove();
  }, [podId, apiKey, clearPod]);
}
