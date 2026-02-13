import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type PodStatus =
  | 'idle'
  | 'creating'
  | 'starting'
  | 'running'
  | 'loading_model'
  | 'ready'
  | 'terminating'
  | 'terminated'
  | 'error';

interface PodState {
  podId: string;
  gpuName: string;
  gpuCost: number;
  gpuType: string;
  secure: boolean;
  status: PodStatus;
  stage: string;
  setPod: (data: {
    podId: string;
    gpuName: string;
    gpuCost: number;
    gpuType: string;
    secure: boolean;
  }) => void;
  setStatus: (status: PodStatus) => void;
  setStage: (stage: string) => void;
  clearPod: () => void;
}

export const usePodStore = create<PodState>()(
  persist(
    (set) => ({
      podId: '',
      gpuName: '',
      gpuCost: 0,
      gpuType: '',
      secure: true,
      status: 'idle',
      stage: '',
      setPod: (data) => set({ ...data, status: 'creating', stage: '' }),
      setStatus: (status) => set({ status }),
      setStage: (stage) => set({ stage }),
      clearPod: () =>
        set({
          podId: '',
          gpuName: '',
          gpuCost: 0,
          gpuType: '',
          secure: true,
          status: 'idle',
          stage: '',
        }),
    }),
    {
      name: 'pod-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
