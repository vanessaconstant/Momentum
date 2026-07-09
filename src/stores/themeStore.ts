import { create } from 'zustand';

import type { ColorScheme } from '@/styles/createTheme';

interface ThemeState {
  colorScheme: ColorScheme;
  setColorScheme: (scheme: ColorScheme) => void;
  toggleColorScheme: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  colorScheme: 'dark',
  setColorScheme: (scheme) => set({ colorScheme: scheme }),
  toggleColorScheme: () =>
    set({ colorScheme: get().colorScheme === 'light' ? 'dark' : 'light' }),
}));
