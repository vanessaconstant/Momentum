import type { CalendarItem } from '@/types/calendar';

export function getCalendarItemRoute(item: CalendarItem): string {
  if (item.habitId) return `/habit/${item.habitId}`;
  if (item.routineId) return `/routine/${item.routineId}`;
  if (item.type === 'milestone' && item.linkedProjectId) return `/project/${item.linkedProjectId}`;
  if (item.type === 'milestone' && item.linkedGoalId) return `/goal/${item.linkedGoalId}`;
  if (item.taskId) return `/task/${item.taskId}`;
  if (item.eventId) return `/calendar/item/event/${item.eventId}`;
  if (item.milestoneId) return `/calendar/item/milestone/${item.milestoneId}`;
  return `/calendar/item/${item.type}/${item.sourceId}`;
}
