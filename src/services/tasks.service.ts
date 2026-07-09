import { supabase } from '@/lib/supabase';
import {
  applySoftDeleteFilter,
  getCurrentUserId,
  throwOnErrorVoid,
  throwOnErrorList,
  throwOnErrorSingle,
} from '@/lib/serviceUtils';
import { createTaskSchema, updateTaskSchema, type CreateTaskInput, type UpdateTaskInput } from '@/schemas';
import type { Task } from '@/types/entities';

export interface TaskListOptions {
  goalId?: string;
  projectId?: string;
  milestoneId?: string;
  includeDeleted?: boolean;
}

export async function listTasks(options: TaskListOptions = {}): Promise<Task[]> {
  const userId = await getCurrentUserId();
  let query = supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .order('sort_order', { ascending: true });

  if (options.goalId) query = query.eq('goal_id', options.goalId);
  if (options.projectId) query = query.eq('project_id', options.projectId);
  if (options.milestoneId) query = query.eq('milestone_id', options.milestoneId);
  query = applySoftDeleteFilter(query, options.includeDeleted);
  return throwOnErrorList(await query);
}

export async function getTaskById(id: string, includeDeleted = false): Promise<Task> {
  const userId = await getCurrentUserId();
  let query = supabase.from('tasks').select('*').eq('id', id).eq('user_id', userId);
  if (!includeDeleted) query = query.is('deleted_at', null);
  return throwOnErrorSingle(await query.maybeSingle());
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const userId = await getCurrentUserId();
  const payload = createTaskSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('tasks')
      .insert({ ...payload, user_id: userId })
      .select('*')
      .single(),
  );
}

export async function updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
  const userId = await getCurrentUserId();
  const payload = updateTaskSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('tasks')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteTask(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('tasks')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

export async function restoreTask(id: string): Promise<Task> {
  const userId = await getCurrentUserId();
  return throwOnErrorSingle(
    await supabase
      .from('tasks')
      .update({ deleted_at: null })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single(),
  );
}
