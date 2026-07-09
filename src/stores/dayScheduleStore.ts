import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface DayScheduleState {
  wakeTime: string;
  sleepTime: string;
  setWakeTime: (time: string) => void;
  setSleepTime: (time: string) => void;
}

export const useDayScheduleStore = create<DayScheduleState>()(
  persist(
    (set) => ({
      wakeTime: '06:30',
      sleepTime: '22:30',
      setWakeTime: (wakeTime) => set({ wakeTime }),
      setSleepTime: (sleepTime) => set({ sleepTime }),
    }),
    {
      name: 'momentum-day-schedule',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + (minutes ?? 0);
}

export function formatMinutesLabel(minutes: number): string {
  const hours24 = Math.floor(minutes / 60) % 24;
  const mins = minutes % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return mins === 0 ? `${hours12}:00 ${period}` : `${hours12}:${String(mins).padStart(2, '0')} ${period}`;
}
