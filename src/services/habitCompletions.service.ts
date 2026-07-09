import { startOfLocalDay } from '@/lib/dateUtils';
import { calculateHabitStreaks } from '@/lib/habitStreaks';
import { fromPostgrestError, getCurrentUserId, throwOnErrorList, throwOnErrorSingle, throwOnErrorVoid } from '@/lib/serviceUtils';
import { supabase } from '@/lib/supabase';
import { completeHabitSchema, type CompleteHabitInput } from '@/schemas/completions';
import { getHabitById, updateHabit } from '@/services/habits.service';
import type { Habit } from '@/types/entities';

export interface HabitCompletion {
  id: string;
  user_id: string;
  habit_id: string;
  completed_on: string;
  completed_at: string;
  notes: string | null;
  created_at: string;
}

function todayDateKey(): string {
  return startOfLocalDay().toISOString().slice(0, 10);
}

export async function listHabitCompletions(
  habitId: string,
  options: { since?: string; limit?: number } = {},
): Promise<HabitCompletion[]> {
  const userId = await getCurrentUserId();
  let query = supabase
    .from('habit_completions')
    .select('*')
    .eq('habit_id', habitId)
    .eq('user_id', userId)
    .order('completed_on', { ascending: false });

  if (options.since) query = query.gte('completed_on', options.since);
  if (options.limit) query = query.limit(options.limit);

  return throwOnErrorList(await query);
}

export async function listHabitCompletionsForDate(
  habitIds: string[],
  completedOn: string,
): Promise<HabitCompletion[]> {
  if (habitIds.length === 0) return [];
  const userId = await getCurrentUserId();
  return throwOnErrorList(
    await supabase
      .from('habit_completions')
      .select('*')
      .eq('user_id', userId)
      .eq('completed_on', completedOn)
      .in('habit_id', habitIds),
  );
}

export async function isHabitCompletedOn(habitId: string, completedOn: string): Promise<boolean> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from('habit_completions')
    .select('id')
    .eq('habit_id', habitId)
    .eq('user_id', userId)
    .eq('completed_on', completedOn)
    .maybeSingle();

  if (error) throw fromPostgrestError(error);
  return Boolean(data);
}

async function syncHabitStreaks(habitId: string): Promise<Habit> {
  const habit = await getHabitById(habitId);
  const completions = await listHabitCompletions(habitId, { limit: 365 });
  const dates = completions.map((row) => row.completed_on);
  const { currentStreak, bestStreak } = calculateHabitStreaks(habit, dates);

  return updateHabit(habitId, {
    current_streak: currentStreak,
    best_streak: Math.max(habit.best_streak, bestStreak),
  });
}

export async function completeHabit(habitId: string, input: CompleteHabitInput = {}): Promise<Habit> {
  const userId = await getCurrentUserId();
  const payload = completeHabitSchema.parse(input);
  const completedOn = payload.completed_on ?? todayDateKey();

  await getHabitById(habitId);

  throwOnErrorSingle(
    await supabase
      .from('habit_completions')
      .insert({
        user_id: userId,
        habit_id: habitId,
        completed_on: completedOn,
        notes: payload.notes ?? null,
      })
      .select('*')
      .single(),
  );

  return syncHabitStreaks(habitId);
}

export async function uncompleteHabit(habitId: string, completedOn?: string): Promise<Habit> {
  const userId = await getCurrentUserId();
  const dateKey = completedOn ?? todayDateKey();

  throwOnErrorVoid(
    await supabase
      .from('habit_completions')
      .delete()
      .eq('habit_id', habitId)
      .eq('user_id', userId)
      .eq('completed_on', dateKey),
  );

  return syncHabitStreaks(habitId);
}

export async function toggleHabitCompletion(habitId: string, completedOn?: string): Promise<Habit> {
  const dateKey = completedOn ?? todayDateKey();
  const done = await isHabitCompletedOn(habitId, dateKey);
  return done ? uncompleteHabit(habitId, dateKey) : completeHabit(habitId, { completed_on: dateKey });
}
