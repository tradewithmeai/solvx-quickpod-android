import { useEffect, useRef } from 'react';
import { usePodStore } from '../stores/podStore';
import { useAuthStore } from '../stores/authStore';
import { getPodStatus } from '../services/runpodApi';
import { HEALTH_POLL_INTERVAL_MS } from '../constants/api';

export function usePodHealth() {
  const podId = usePodStore((s) => s.podId);
  const status = usePodStore((s) => s.status);
  const setStatus = usePodStore((s) => s.setStatus);
  const clearPod = usePodStore((s) => s.clearPod);
  const apiKey = useAuthStore((s) => s.runpodApiKey);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!podId || status !== 'ready') {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(async () => {
      const info = await getPodStatus(apiKey, podId);
      if (!info || info.desiredStatus !== 'RUNNING') {
        setStatus('terminated');
        clearPod();
      }
    }, HEALTH_POLL_INTERVAL_MS);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [podId, status, apiKey]);
}
