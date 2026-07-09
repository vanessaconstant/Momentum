import { rescheduleTargetFromCalendarItem, rescheduleTargetFromMissedItem } from '@/lib/rescheduleTargets';
import { useRescheduleModalStore } from '@/stores/rescheduleModalStore';
import type { CalendarItem } from '@/types/calendar';
import type { DidntGetDoneItem } from '@/types/today';
import type { RescheduleTarget } from '@/types/reschedule';

export function useOpenReschedule() {
  const open = useRescheduleModalStore((state) => state.open);

  return {
    openTarget: (target: RescheduleTarget) => open(target),
    openCalendarItem: (item: CalendarItem) => open(rescheduleTargetFromCalendarItem(item)),
    openMissedItem: (item: DidntGetDoneItem) => open(rescheduleTargetFromMissedItem(item)),
  };
}
