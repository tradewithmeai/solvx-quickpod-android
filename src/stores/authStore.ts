import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AuthState {
  runpodApiKey: string;
  vllmApiKey: string;
  onboardingComplete: boolean;
  setRunpodApiKey: (key: string) => void;
  setVllmApiKey: (key: string) => void;
  setOnboardingComplete: (v: boolean) => void;
  clearAll: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      runpodApiKey: '',
      vllmApiKey: '',
      onboardingComplete: false,
      setRunpodApiKey: (key) => set({ runpodApiKey: key }),
      setVllmApiKey: (key) => set({ vllmApiKey: key }),
      setOnboardingComplete: (v) => set({ onboardingComplete: v }),
      clearAll: () =>
        set({ runpodApiKey: '', vllmApiKey: '', onboardingComplete: false }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
