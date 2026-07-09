export type CalendarViewMode = 'day' | 'week' | 'month';

export type CalendarItemType = 'task' | 'habit' | 'routine' | 'event' | 'milestone';

export type CalendarSourceType = 'task' | 'calendar_event' | 'habit' | 'milestone';

export interface CalendarFilters {
  tasks: boolean;
  habits: boolean;
  routines: boolean;
  events: boolean;
  goalsProjects: boolean;
}

export const DEFAULT_CALENDAR_FILTERS: CalendarFilters = {
  tasks: true,
  habits: false,
  routines: true,
  events: true,
  goalsProjects: true,
};

export interface CalendarItem {
  id: string;
  title: string;
  type: CalendarItemType;
  dateKey: string;
  startAt: string | null;
  endAt: string | null;
  allDay: boolean;
  status?: string;
  linkedGoalId?: string;
  linkedGoalTitle?: string;
  linkedProjectId?: string;
  linkedProjectTitle?: string;
  sourceType: CalendarSourceType;
  sourceId: string;
  taskId?: string;
  habitId?: string;
  routineId?: string;
  milestoneId?: string;
  eventId?: string;
  subtitle?: string;
  description?: string | null;
  timeLabel?: string;
  durationMinutes?: number | null;
  category?: string | null;
  iconKey?: string | null;
  iconColor?: string | null;
}

export const CALENDAR_FILTER_OPTIONS: { key: keyof CalendarFilters; label: string }[] = [
  { key: 'tasks', label: 'Tasks' },
  { key: 'routines', label: 'Routines' },
  { key: 'events', label: 'Events' },
  { key: 'goalsProjects', label: 'Goals/Projects' },
];

export const CALENDAR_TYPE_LABELS: Record<CalendarItemType, string> = {
  task: 'Task',
  habit: 'Habit',
  routine: 'Routine',
  event: 'Event',
  milestone: 'Milestone',
};
