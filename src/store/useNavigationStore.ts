'use client';

import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

type NavigationState = {
  activeNav: string;
  setActiveNav: (item: string) => void;
};

export const useNavigationStore = create<NavigationState>()(
  persist(
    (set) => ({
      activeNav: 'Курсы',
      setActiveNav: (item) => set({ activeNav: item }),
    }),
    {
      name: 'veravla-navigation',
      storage: createJSONStorage(() => {
        if (typeof window !== 'undefined') {
          return localStorage;
        }

        const noopStorage: StateStorage = {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {},
        };

        return noopStorage;
      }),
      partialize: (state) => ({ activeNav: state.activeNav }),
    },
  ),
);
