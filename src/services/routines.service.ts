import { supabase } from '@/lib/supabase';
import {
  applySoftDeleteFilter,
  getCurrentUserId,
  throwOnErrorList,
  throwOnErrorSingle,
  throwOnErrorVoid,
} from '@/lib/serviceUtils';
import {
  createRoutineSchema,
  createRoutineStepSchema,
  updateRoutineSchema,
  updateRoutineStepSchema,
  type CreateRoutineInput,
  type CreateRoutineStepInput,
  type UpdateRoutineInput,
  type UpdateRoutineStepInput,
} from '@/schemas';
import type { Routine, RoutineStep } from '@/types/entities';

export interface RoutineListOptions {
  includeDeleted?: boolean;
}

export async function listRoutines(options: RoutineListOptions = {}): Promise<Routine[]> {
  const userId = await getCurrentUserId();
  let query = supabase
    .from('routines')
    .select('*')
    .eq('user_id', userId)
    .order('sort_order', { ascending: true });

  query = applySoftDeleteFilter(query, options.includeDeleted);
  return throwOnErrorList(await query);
}

export async function getRoutineById(id: string, includeDeleted = false): Promise<Routine> {
  const userId = await getCurrentUserId();
  let query = supabase.from('routines').select('*').eq('id', id).eq('user_id', userId);
  if (!includeDeleted) query = query.is('deleted_at', null);
  return throwOnErrorSingle(await query.maybeSingle());
}

export async function createRoutine(input: CreateRoutineInput): Promise<Routine> {
  const userId = await getCurrentUserId();
  const payload = createRoutineSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('routines')
      .insert({ ...payload, user_id: userId })
      .select('*')
      .single(),
  );
}

export async function updateRoutine(id: string, input: UpdateRoutineInput): Promise<Routine> {
  const userId = await getCurrentUserId();
  const payload = updateRoutineSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('routines')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteRoutine(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('routines')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

export async function restoreRoutine(id: string): Promise<Routine> {
  const userId = await getCurrentUserId();
  return throwOnErrorSingle(
    await supabase
      .from('routines')
      .update({ deleted_at: null })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single(),
  );
}

export async function listRoutineSteps(
  routineId: string,
  includeDeleted = false,
): Promise<RoutineStep[]> {
  const userId = await getCurrentUserId();
  let query = supabase
    .from('routine_steps')
    .select('*')
    .eq('user_id', userId)
    .eq('routine_id', routineId)
    .order('sort_order', { ascending: true });

  if (!includeDeleted) query = query.is('deleted_at', null);
  return throwOnErrorList(await query);
}

export async function getRoutineStepById(id: string, includeDeleted = false): Promise<RoutineStep> {
  const userId = await getCurrentUserId();
  let query = supabase.from('routine_steps').select('*').eq('id', id).eq('user_id', userId);
  if (!includeDeleted) query = query.is('deleted_at', null);
  return throwOnErrorSingle(await query.maybeSingle());
}

export async function createRoutineStep(input: CreateRoutineStepInput): Promise<RoutineStep> {
  const userId = await getCurrentUserId();
  const payload = createRoutineStepSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('routine_steps')
      .insert({ ...payload, user_id: userId })
      .select('*')
      .single(),
  );
}

export async function updateRoutineStep(
  id: string,
  input: UpdateRoutineStepInput,
): Promise<RoutineStep> {
  const userId = await getCurrentUserId();
  const payload = updateRoutineStepSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('routine_steps')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteRoutineStep(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('routine_steps')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

export async function restoreRoutineStep(id: string): Promise<RoutineStep> {
  const userId = await getCurrentUserId();
  return throwOnErrorSingle(
    await supabase
      .from('routine_steps')
      .update({ deleted_at: null })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single(),
  );
}
