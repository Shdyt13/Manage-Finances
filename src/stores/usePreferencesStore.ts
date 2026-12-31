import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ThemeMode } from '@/types';

interface PreferencesState {
  theme: ThemeMode;
  hideBalances: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleHideBalances: () => void;
  setHideBalances: (hidden: boolean) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      theme: 'adaptive',
      hideBalances: false,
      setTheme: (theme) => set({ theme }),
      toggleHideBalances: () => set((state) => ({ hideBalances: !state.hideBalances })),
      setHideBalances: (hideBalances) => set({ hideBalances }),
    }),
    {
      name: 'manage-finances-preferences',
    },
  ),
);
