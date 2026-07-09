export function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function startOfLocalDay(date: Date = new Date()): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function endOfLocalDay(date: Date = new Date()): Date {
  const next = new Date(date);
  next.setHours(23, 59, 59, 999);
  return next;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function addMonths(date: Date, months: number): Date {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next;
}

export function startOfWeek(date: Date = new Date()): Date {
  const next = startOfLocalDay(date);
  next.setDate(next.getDate() - next.getDay());
  return next;
}

export function endOfWeek(date: Date = new Date()): Date {
  return endOfLocalDay(addDays(startOfWeek(date), 6));
}

export function startOfMonth(date: Date = new Date()): Date {
  const next = startOfLocalDay(date);
  next.setDate(1);
  return next;
}

export function endOfMonth(date: Date = new Date()): Date {
  const next = startOfLocalDay(date);
  next.setMonth(next.getMonth() + 1, 0);
  return endOfLocalDay(next);
}

export function parseDateKey(key: string): Date {
  return new Date(`${key}T12:00:00`);
}

export function formatMonthYear(date: Date): string {
  return date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

export function formatDayHeading(date: Date): string {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatShortWeekday(date: Date): string {
  return date.toLocaleDateString(undefined, { weekday: 'short' });
}

export function formatTimeLabel(date: Date, allDay = false): string {
  if (allDay) return 'All day';
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function formatTimeRange(startAt: string, endAt?: string | null, allDay = false): string {
  if (allDay) return 'All day';
  const start = new Date(startAt);
  if (Number.isNaN(start.getTime())) return 'All day';
  const startLabel = formatTimeLabel(start);
  if (!endAt) return startLabel;
  const end = new Date(endAt);
  if (Number.isNaN(end.getTime())) return startLabel;
  return `${startLabel} – ${formatTimeLabel(end)}`;
}

export function combineDateAndTime(dateKey: string, timeValue: string): Date {
  const [hours, minutes] = timeValue.split(':').map(Number);
  const date = parseDateKey(dateKey);
  date.setHours(hours, minutes ?? 0, 0, 0);
  return date;
}

export function eachDateInRange(start: Date, end: Date): Date[] {
  const dates: Date[] = [];
  let cursor = startOfLocalDay(start);
  const last = startOfLocalDay(end);
  while (cursor <= last) {
    dates.push(new Date(cursor));
    cursor = addDays(cursor, 1);
  }
  return dates;
}

export function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatEventSchedule(startAt: string, allDay = false): string {
  const date = new Date(startAt);
  if (Number.isNaN(date.getTime())) return startAt;

  const now = new Date();
  const time = allDay
    ? 'All day'
    : date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

  if (isSameLocalDay(date, now)) {
    return `Today · ${time}`;
  }

  const tomorrow = addDays(startOfLocalDay(now), 1);
  if (isSameLocalDay(date, tomorrow)) {
    return `Tomorrow · ${time}`;
  }

  const day = date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  return `${day} · ${time}`;
}
