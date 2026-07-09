import { addDays, startOfLocalDay } from '@/lib/dateUtils';
import type { Habit } from '@/types/entities';

export interface HabitFrequencyConfig {
  days_of_week?: number[];
  interval_days?: number;
  skipped_dates?: string[];
  daily_target?: number;
  unit?: string;
}

export function parseFrequencyConfig(raw: unknown): HabitFrequencyConfig | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const config = raw as HabitFrequencyConfig;
  return config;
}

function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function parseDateKey(key: string): Date {
  return new Date(`${key}T12:00:00`);
}

export function isHabitScheduledOnDay(date: Date, habit: Habit): boolean {
  const config = parseFrequencyConfig(habit.frequency_config);
  const dateKey = toDateKey(date);
  if (config?.skipped_dates?.includes(dateKey)) return false;
  if (habit.frequency === 'daily') return true;
  if (habit.frequency === 'weekly') {
    return date.getDay() === 1;
  }
  if (habit.frequency === 'custom') {
    if (config?.days_of_week?.length) {
      return config.days_of_week.includes(date.getDay());
    }
    if (config?.interval_days && config.interval_days > 0) {
      const epoch = startOfLocalDay(habit.created_at ? new Date(habit.created_at) : date);
      const diff = Math.floor((startOfLocalDay(date).getTime() - epoch.getTime()) / 86400000);
      return diff % config.interval_days === 0;
    }
    return true;
  }
  return true;
}

export function calculateHabitStreaks(
  habit: Habit,
  completionDates: string[],
): { currentStreak: number; bestStreak: number } {
  const completed = new Set(completionDates);
  const today = startOfLocalDay();
  const todayKey = toDateKey(today);

  let bestStreak = 0;
  let currentStreak = 0;

  if (habit.frequency === 'weekly') {
    const weeks = new Set(
      completionDates.map((key) => {
        const date = parseDateKey(key);
        const start = new Date(date);
        start.setDate(date.getDate() - ((date.getDay() + 6) % 7));
        return toDateKey(start);
      }),
    );
    const weekKeys = [...weeks].sort();
    let run = 0;
    let prevWeek: Date | null = null;
    for (const weekKey of weekKeys) {
      const weekStart = parseDateKey(weekKey);
      if (prevWeek) {
        const expected = addDays(prevWeek, 7);
        if (toDateKey(weekStart) !== toDateKey(expected)) {
          bestStreak = Math.max(bestStreak, run);
          run = 0;
        }
      }
      run += 1;
      prevWeek = weekStart;
      bestStreak = Math.max(bestStreak, run);
    }
    const thisWeekStart = new Date(today);
    thisWeekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    currentStreak = weeks.has(toDateKey(thisWeekStart)) ? 1 : 0;
    if (currentStreak && run > 1) currentStreak = run;
    return { currentStreak, bestStreak: Math.max(bestStreak, currentStreak) };
  }

  let cursor = completed.has(todayKey) ? today : addDays(today, -1);
  while (completed.has(toDateKey(cursor)) && isHabitScheduledOnDay(cursor, habit)) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  const sorted = [...completed].sort();
  let run = 0;
  let prev: Date | null = null;
  for (const key of sorted) {
    const date = parseDateKey(key);
    if (!isHabitScheduledOnDay(date, habit)) continue;
    if (prev) {
      let expected = addDays(prev, 1);
      while (!isHabitScheduledOnDay(expected, habit) && expected < date) {
        expected = addDays(expected, 1);
      }
      if (toDateKey(expected) !== key) {
        bestStreak = Math.max(bestStreak, run);
        run = 0;
      }
    }
    run += 1;
    prev = date;
    bestStreak = Math.max(bestStreak, run);
  }

  return { currentStreak, bestStreak: Math.max(bestStreak, currentStreak) };
}

export function getMissedHabitDates(
  habit: Habit,
  completionDates: string[],
  lookbackDays = 14,
): string[] {
  const completed = new Set(completionDates);
  const missed: string[] = [];
  const today = startOfLocalDay();

  for (let i = 1; i <= lookbackDays; i += 1) {
    const date = addDays(today, -i);
    const key = toDateKey(date);
    if (isHabitScheduledOnDay(date, habit) && !completed.has(key)) {
      missed.push(key);
    }
  }

  return missed;
}

export function formatMissedHabitLabel(missedDates: string[]): string | null {
  if (missedDates.length === 0) return null;
  const mostRecent = missedDates[0];
  const yesterday = toDateKey(addDays(startOfLocalDay(), -1));
  if (mostRecent === yesterday) return 'Missed yesterday';
  return 'Not completed recently';
}

export function getHabitMomentumImpact(streak: number): string {
  if (streak >= 7) return 'Strong momentum';
  if (streak >= 2) return 'Building momentum';
  if (streak === 1) return 'Getting started';
  return 'Pick it back up today';
}
