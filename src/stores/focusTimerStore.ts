import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface FocusTimerSettingsState {
  doNotDisturb: boolean;
  breakMinutes: number;
  setDoNotDisturb: (value: boolean) => void;
  setBreakMinutes: (minutes: number) => void;
}

export const useFocusTimerStore = create<FocusTimerSettingsState>()(
  persist(
    (set) => ({
      doNotDisturb: true,
      breakMinutes: 5,
      setDoNotDisturb: (doNotDisturb) => set({ doNotDisturb }),
      setBreakMinutes: (breakMinutes) => set({ breakMinutes }),
    }),
    {
      name: 'momentum-focus-timer',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
