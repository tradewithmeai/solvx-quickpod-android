import { useState, useCallback, useRef } from 'react';
import { usePodStore } from '../stores/podStore';
import { useAuthStore } from '../stores/authStore';
import { createPod, getPodStatus } from '../services/runpodApi';
import { checkModelReady } from '../services/vllmApi';
import { buildPodPayload } from '../utils/podPayload';
import { POD_POLL_INTERVAL_MS } from '../constants/api';

export function usePodLaunch() {
  const { gpuType, secure, setPod, setStatus, setStage, clearPod } = usePodStore();
  const gpuName = usePodStore((s) => s.gpuName);
  const gpuCost = usePodStore((s) => s.gpuCost);
  const runpodKey = useAuthStore((s) => s.runpodApiKey);
  const vllmKey = useAuthStore((s) => s.vllmApiKey);

  const [error, setError] = useState('');
  const cancelledRef = useRef(false);

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  const launch = useCallback(async () => {
    cancelledRef.current = false;
    setError('');
    setStatus('creating');
    setStage('Creating pod...');

    try {
      // 1. Create the pod
      const payload = buildPodPayload(gpuType, 1, vllmKey, runpodKey, secure);
      const podId = await createPod(runpodKey, payload);

      if (cancelledRef.current) return;

      // Update store with the real pod ID
      setPod({ podId, gpuName, gpuCost, gpuType, secure });
      setStatus('starting');
      setStage('Finding available GPU...');

      // 2. Wait for pod to be running
      let isRunning = false;
      while (!isRunning && !cancelledRef.current) {
        await sleep(POD_POLL_INTERVAL_MS);
        const info = await getPodStatus(runpodKey, podId);

        if (!info) continue;

        if (info.machineId && info.lastStartedAt) {
          setStage('Container starting...');
        } else if (info.machineId) {
          setStage('GPU assigned, preparing container...');
        }

        if (info.desiredStatus === 'RUNNING' && info.lastStartedAt) {
          isRunning = true;
          setStatus('running');
          setStage('GPU pod is running!');
        }
      }

      if (cancelledRef.current) return;

      // 3. Wait for vLLM model to load
      setStatus('loading_model');
      setStage('Loading AI model...');

      let modelReady = false;
      while (!modelReady && !cancelledRef.current) {
        await sleep(POD_POLL_INTERVAL_MS * 2);
        modelReady = await checkModelReady(podId, vllmKey);
      }

      if (cancelledRef.current) return;

      setStatus('ready');
      setStage('Ready!');
    } catch (e: any) {
      if (!cancelledRef.current) {
        setStatus('error');
        setStage('');
        setError(e?.message ?? 'Pod launch failed');
      }
    }
  }, [gpuType, gpuName, gpuCost, secure, runpodKey, vllmKey, setPod, setStatus, setStage]);

  const cancel = useCallback(() => {
    cancelledRef.current = true;
    clearPod();
  }, [clearPod]);

  return { launch, cancel, error };
}
