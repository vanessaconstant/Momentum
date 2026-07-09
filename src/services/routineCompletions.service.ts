import { startOfLocalDay } from '@/lib/dateUtils';
import { fromPostgrestError, getCurrentUserId, throwOnErrorList, throwOnErrorVoid } from '@/lib/serviceUtils';
import { supabase } from '@/lib/supabase';
import { completeRoutineStepSchema, type CompleteRoutineStepInput } from '@/schemas/completions';
import { getRoutineById, listRoutineSteps } from '@/services/routines.service';

export interface RoutineStepCompletion {
  id: string;
  user_id: string;
  routine_id: string;
  routine_step_id: string;
  completed_on: string;
  completed_at: string;
  created_at: string;
}

function todayDateKey(): string {
  return startOfLocalDay().toISOString().slice(0, 10);
}

export async function listRoutineStepCompletions(
  routineId: string,
  completedOn?: string,
): Promise<RoutineStepCompletion[]> {
  const userId = await getCurrentUserId();
  let query = supabase
    .from('routine_step_completions')
    .select('*')
    .eq('routine_id', routineId)
    .eq('user_id', userId)
    .order('completed_at', { ascending: true });

  if (completedOn) query = query.eq('completed_on', completedOn);

  return throwOnErrorList(await query);
}

export async function listRoutineStepCompletionsForDate(
  routineIds: string[],
  completedOn: string,
): Promise<RoutineStepCompletion[]> {
  if (routineIds.length === 0) return [];
  const userId = await getCurrentUserId();
  return throwOnErrorList(
    await supabase
      .from('routine_step_completions')
      .select('*')
      .eq('user_id', userId)
      .eq('completed_on', completedOn)
      .in('routine_id', routineIds),
  );
}

export async function isRoutineStepCompletedOn(
  routineStepId: string,
  completedOn: string,
): Promise<boolean> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from('routine_step_completions')
    .select('id')
    .eq('routine_step_id', routineStepId)
    .eq('user_id', userId)
    .eq('completed_on', completedOn)
    .maybeSingle();

  if (error) throw fromPostgrestError(error);
  return Boolean(data);
}

export async function completeRoutineStep(input: CompleteRoutineStepInput): Promise<void> {
  const userId = await getCurrentUserId();
  const payload = completeRoutineStepSchema.parse(input);
  const completedOn = payload.completed_on ?? todayDateKey();

  await getRoutineById(payload.routine_id);
  const steps = await listRoutineSteps(payload.routine_id);
  if (!steps.some((step) => step.id === payload.routine_step_id)) {
    throw new Error('Routine step not found');
  }

  throwOnErrorVoid(
    await supabase.from('routine_step_completions').insert({
      user_id: userId,
      routine_id: payload.routine_id,
      routine_step_id: payload.routine_step_id,
      completed_on: completedOn,
    }),
  );
}

export async function uncompleteRoutineStep(
  routineStepId: string,
  completedOn?: string,
): Promise<void> {
  const userId = await getCurrentUserId();
  const dateKey = completedOn ?? todayDateKey();

  throwOnErrorVoid(
    await supabase
      .from('routine_step_completions')
      .delete()
      .eq('routine_step_id', routineStepId)
      .eq('user_id', userId)
      .eq('completed_on', dateKey),
  );
}

export async function toggleRoutineStepCompletion(
  routineId: string,
  routineStepId: string,
  completedOn?: string,
): Promise<boolean> {
  const dateKey = completedOn ?? todayDateKey();
  const done = await isRoutineStepCompletedOn(routineStepId, dateKey);
  if (done) {
    await uncompleteRoutineStep(routineStepId, dateKey);
    return false;
  }
  await completeRoutineStep({ routine_id: routineId, routine_step_id: routineStepId, completed_on: dateKey });
  return true;
}

export async function getRoutineProgressForDate(
  routineId: string,
  completedOn?: string,
): Promise<{ completedCount: number; totalCount: number; completedStepIds: Set<string> }> {
  const dateKey = completedOn ?? todayDateKey();
  const [steps, completions] = await Promise.all([
    listRoutineSteps(routineId),
    listRoutineStepCompletions(routineId, dateKey),
  ]);

  const completedStepIds = new Set(completions.map((row) => row.routine_step_id));
  return {
    completedCount: completedStepIds.size,
    totalCount: steps.length,
    completedStepIds,
  };
}
