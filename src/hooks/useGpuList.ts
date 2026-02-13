import { useState, useCallback } from 'react';
import { fetchAvailableGpus, type GpuOption } from '../services/runpodGraphql';
import { useAuthStore } from '../stores/authStore';

export function useGpuList() {
  const apiKey = useAuthStore((s) => s.runpodApiKey);
  const [gpus, setGpus] = useState<GpuOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchGpus = useCallback(
    async (minVramGb: number) => {
      setLoading(true);
      setError('');
      try {
        const results = await fetchAvailableGpus(apiKey, minVramGb);
        setGpus(results);
        if (results.length === 0) {
          setError('No GPUs available for this VRAM requirement');
        }
      } catch (e: any) {
        setError(e?.message ?? 'Failed to fetch GPUs');
        setGpus([]);
      } finally {
        setLoading(false);
      }
    },
    [apiKey],
  );

  return { gpus, loading, error, fetchGpus };
}
