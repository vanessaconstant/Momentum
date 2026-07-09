import { formatDisplayDate } from '@/lib/rescheduleDates';
import type { RescheduleActionType } from '@/types/reschedule';

export interface RescheduleLogMetadata {
  action_type: RescheduleActionType;
  item_type: string;
  item_id: string;
  previous_date: string | null;
  previous_time: string | null;
  previous_duration: number | null;
  new_date: string | null;
  new_time: string | null;
  new_duration: number | null;
}

export function buildRescheduleLogMessage(
  title: string,
  actionType: RescheduleActionType,
  previousDate: string | null,
  newDate: string | null,
  previousDuration: number | null,
  newDuration: number | null,
): string {
  const quoted = `'${title}'`;

  if (actionType === 'removed_from_calendar') {
    return `Removed ${quoted} from calendar.`;
  }

  if (actionType === 'duration_changed' && previousDuration && newDuration) {
    return `Changed duration for ${quoted} from ${previousDuration} min to ${newDuration} min.`;
  }

  if (actionType === 'moved_to_today') {
    return `Moved ${quoted} to today.`;
  }

  if (actionType === 'moved_to_tomorrow') {
    return `Moved ${quoted} to tomorrow.`;
  }

  if (actionType === 'moved_to_next_week') {
    return `Moved ${quoted} to next week.`;
  }

  if (previousDate && newDate && previousDate !== newDate) {
    return `Moved ${quoted} from ${formatDisplayDate(previousDate)} to ${formatDisplayDate(newDate)}.`;
  }

  return `Rescheduled ${quoted}.`;
}
