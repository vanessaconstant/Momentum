import { supabase } from '@/lib/supabase';
import {
  applySoftDeleteFilter,
  getCurrentUserId,
  throwOnErrorList,
  throwOnErrorSingle,
  throwOnErrorVoid,
  toJson,
} from '@/lib/serviceUtils';
import { createHabitSchema, updateHabitSchema, type CreateHabitInput, type UpdateHabitInput } from '@/schemas';
import type { Habit } from '@/types/entities';

export interface HabitListOptions {
  includeDeleted?: boolean;
}

export async function listHabits(options: HabitListOptions = {}): Promise<Habit[]> {
  const userId = await getCurrentUserId();
  let query = supabase
    .from('habits')
    .select('*')
    .eq('user_id', userId)
    .order('sort_order', { ascending: true });

  query = applySoftDeleteFilter(query, options.includeDeleted);
  return throwOnErrorList(await query);
}

export async function getHabitById(id: string, includeDeleted = false): Promise<Habit> {
  const userId = await getCurrentUserId();
  let query = supabase.from('habits').select('*').eq('id', id).eq('user_id', userId);
  if (!includeDeleted) query = query.is('deleted_at', null);
  return throwOnErrorSingle(await query.maybeSingle());
}

export async function createHabit(input: CreateHabitInput): Promise<Habit> {
  const userId = await getCurrentUserId();
  const payload = createHabitSchema.parse(input);
  const { frequency_config, ...rest } = payload;
  return throwOnErrorSingle(
    await supabase
      .from('habits')
      .insert({
        ...rest,
        frequency_config: toJson(frequency_config ?? null),
        user_id: userId,
      })
      .select('*')
      .single(),
  );
}

export async function updateHabit(id: string, input: UpdateHabitInput): Promise<Habit> {
  const userId = await getCurrentUserId();
  const payload = updateHabitSchema.parse(input);
  const { frequency_config, ...rest } = payload;
  return throwOnErrorSingle(
    await supabase
      .from('habits')
      .update({
        ...rest,
        ...(frequency_config !== undefined
          ? { frequency_config: toJson(frequency_config ?? null) }
          : {}),
      })
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteHabit(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('habits')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

export async function restoreHabit(id: string): Promise<Habit> {
  const userId = await getCurrentUserId();
  return throwOnErrorSingle(
    await supabase
      .from('habits')
      .update({ deleted_at: null })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single(),
  );
}
