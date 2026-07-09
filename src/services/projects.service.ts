import { supabase } from '@/lib/supabase';
import {
  applySoftDeleteFilter,
  getCurrentUserId,
  throwOnErrorList,
  throwOnErrorSingle,
  throwOnErrorVoid,
} from '@/lib/serviceUtils';
import {
  createProjectSchema,
  updateProjectSchema,
  type CreateProjectInput,
  type UpdateProjectInput,
} from '@/schemas';
import type { Project } from '@/types/entities';

export interface ProjectListOptions {
  goalId?: string;
  includeDeleted?: boolean;
}

export async function listProjects(options: ProjectListOptions = {}): Promise<Project[]> {
  const userId = await getCurrentUserId();
  let query = supabase
    .from('projects')
    .select('*')
    .eq('user_id', userId)
    .order('sort_order', { ascending: true });

  if (options.goalId) query = query.eq('goal_id', options.goalId);
  query = applySoftDeleteFilter(query, options.includeDeleted);
  return throwOnErrorList(await query);
}

export async function getProjectById(id: string, includeDeleted = false): Promise<Project> {
  const userId = await getCurrentUserId();
  let query = supabase.from('projects').select('*').eq('id', id).eq('user_id', userId);
  if (!includeDeleted) query = query.is('deleted_at', null);
  return throwOnErrorSingle(await query.maybeSingle());
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  const userId = await getCurrentUserId();
  const payload = createProjectSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('projects')
      .insert({ ...payload, user_id: userId })
      .select('*')
      .single(),
  );
}

export async function updateProject(id: string, input: UpdateProjectInput): Promise<Project> {
  const userId = await getCurrentUserId();
  const payload = updateProjectSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('projects')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteProject(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('projects')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

export async function restoreProject(id: string): Promise<Project> {
  const userId = await getCurrentUserId();
  return throwOnErrorSingle(
    await supabase
      .from('projects')
      .update({ deleted_at: null })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single(),
  );
}
