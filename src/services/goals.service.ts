import { supabase } from '@/lib/supabase';
import {
  applySoftDeleteFilter,
  getCurrentUserId,
  throwOnErrorList,
  throwOnErrorSingle,
  throwOnErrorVoid,
} from '@/lib/serviceUtils';
import { createGoalSchema, updateGoalSchema, type CreateGoalInput, type UpdateGoalInput } from '@/schemas';
import type { Goal } from '@/types/entities';

export interface GoalListOptions {
  includeDeleted?: boolean;
}

export async function listGoals(options: GoalListOptions = {}): Promise<Goal[]> {
  const userId = await getCurrentUserId();
  let query = supabase
    .from('goals')
    .select('*')
    .eq('user_id', userId)
    .order('sort_order', { ascending: true });

  query = applySoftDeleteFilter(query, options.includeDeleted);
  return throwOnErrorList(await query);
}

export async function getGoalById(id: string, includeDeleted = false): Promise<Goal> {
  const userId = await getCurrentUserId();
  let query = supabase.from('goals').select('*').eq('id', id).eq('user_id', userId);
  if (!includeDeleted) query = query.is('deleted_at', null);
  return throwOnErrorSingle(await query.maybeSingle());
}

export async function createGoal(input: CreateGoalInput): Promise<Goal> {
  const userId = await getCurrentUserId();
  const payload = createGoalSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('goals')
      .insert({ ...payload, user_id: userId })
      .select('*')
      .single(),
  );
}

export async function updateGoal(id: string, input: UpdateGoalInput): Promise<Goal> {
  const userId = await getCurrentUserId();
  const payload = updateGoalSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('goals')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteGoal(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('goals')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

export async function restoreGoal(id: string): Promise<Goal> {
  const userId = await getCurrentUserId();
  return throwOnErrorSingle(
    await supabase
      .from('goals')
      .update({ deleted_at: null })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single(),
  );
}
