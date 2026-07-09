import { create } from 'zustand';

import type { RescheduleTarget, ScheduleSnapshot } from '@/types/reschedule';

interface UndoState {
  message: string;
  target: RescheduleTarget | null;
  snapshot: ScheduleSnapshot | null;
  show: (message: string, target: RescheduleTarget, snapshot: ScheduleSnapshot) => void;
  clear: () => void;
}

export const useRescheduleUndoStore = create<UndoState>((set) => ({
  message: '',
  target: null,
  snapshot: null,
  show: (message, target, snapshot) => set({ message, target, snapshot }),
  clear: () => set({ message: '', target: null, snapshot: null }),
}));
