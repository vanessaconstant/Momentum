import { create } from 'zustand';

import type { RescheduleTarget } from '@/types/reschedule';

interface RescheduleModalState {
  target: RescheduleTarget | null;
  open: (target: RescheduleTarget) => void;
  close: () => void;
}

export const useRescheduleModalStore = create<RescheduleModalState>((set) => ({
  target: null,
  open: (target) => set({ target }),
  close: () => set({ target: null }),
}));
