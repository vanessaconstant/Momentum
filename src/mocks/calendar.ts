import type { TaskCategory } from './today';

export type CalendarView = 'day' | 'week' | 'month';

export interface MockCalendarEvent {
  id: string;
  title: string;
  subtitle: string;
  startHour: number;
  durationHours: number;
  category: TaskCategory;
  dayOffset?: number;
}

export interface MockCalendarDay {
  date: number;
  isToday?: boolean;
  isSelected?: boolean;
  hasEvents?: boolean;
  dotColors?: string[];
}

export const mockCalendarMonth = 'May 2025';
export const mockSelectedDate = 'May 28';
export const mockWeekRange = 'May 25 – May 31';

export const mockWeekDays = [
  { label: 'Sun', date: 25 },
  { label: 'Mon', date: 26 },
  { label: 'Tue', date: 27 },
  { label: 'Wed', date: 28, isToday: true },
  { label: 'Thu', date: 29 },
  { label: 'Fri', date: 30 },
  { label: 'Sat', date: 31 },
];

export const mockFilterChips = ['All', 'Tasks', 'Habits', 'Events'] as const;

export const mockDayEvents: MockCalendarEvent[] = [
  { id: 'e1', title: 'Morning Routine', subtitle: '6 habits', startHour: 8, durationHours: 1, category: 'habit' },
  { id: 'e2', title: 'Starvia - Content', subtitle: 'Write actor profiles', startHour: 9, durationHours: 1.5, category: 'content' },
  { id: 'e3', title: 'Starvia - SEO', subtitle: 'Focus block', startHour: 10.5, durationHours: 1, category: 'focus' },
  { id: 'e4', title: 'Lunch', subtitle: 'Break', startHour: 12, durationHours: 1, category: 'event' },
  { id: 'e5', title: 'Review emails', subtitle: 'Admin', startHour: 14, durationHours: 0.5, category: 'admin' },
  { id: 'e6', title: 'Korean Study', subtitle: '30 min', startHour: 16, durationHours: 0.5, category: 'learning' },
  { id: 'e7', title: 'Night Routine', subtitle: '5 habits', startHour: 21, durationHours: 0.5, category: 'habit' },
];

export const mockWeekEvents: MockCalendarEvent[] = [
  { id: 'w1', title: 'Content', subtitle: 'Starvia', startHour: 9, durationHours: 2, category: 'content', dayOffset: 0 },
  { id: 'w2', title: 'SEO Focus', subtitle: 'Starvia', startHour: 10, durationHours: 1.5, category: 'focus', dayOffset: 1 },
  { id: 'w3', title: 'Korean', subtitle: 'Study', startHour: 16, durationHours: 1, category: 'learning', dayOffset: 2 },
  { id: 'w4', title: 'Admin', subtitle: 'Emails', startHour: 14, durationHours: 1, category: 'admin', dayOffset: 3 },
  { id: 'w5', title: 'Content', subtitle: 'Starvia', startHour: 9, durationHours: 2, category: 'content', dayOffset: 4 },
];

export const mockMonthDays: MockCalendarDay[] = Array.from({ length: 35 }, (_, i) => {
  const date = i - 3;
  if (date < 1 || date > 31) return { date: 0 };
  const dots: string[] = [];
  if ([5, 12, 19, 26].includes(date)) dots.push('#7C3AED');
  if ([8, 15, 22, 29].includes(date)) dots.push('#22C55E');
  if ([10, 20, 30].includes(date)) dots.push('#F59E0B');
  return {
    date,
    isToday: date === 28,
    isSelected: date === 28,
    hasEvents: dots.length > 0,
    dotColors: dots,
  };
});

export const mockMonthAgenda = [
  { id: 'a1', time: '9:00 AM', title: 'Write actor profiles', subtitle: 'Starvia • Content', category: 'content' as TaskCategory },
  { id: 'a2', time: '2:00 PM', title: 'Review emails', subtitle: 'Admin', category: 'admin' as TaskCategory },
  { id: 'a3', time: '4:00 PM', title: 'Korean Study', subtitle: 'Learn Korean', category: 'learning' as TaskCategory },
];
