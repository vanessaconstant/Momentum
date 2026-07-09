import { supabase } from '@/lib/supabase';
import {
  applySoftDeleteFilter,
  getCurrentUserId,
  throwOnErrorList,
  throwOnErrorSingle,
  throwOnErrorVoid,
} from '@/lib/serviceUtils';
import {
  createMilestoneSchema,
  updateMilestoneSchema,
  type CreateMilestoneInput,
  type UpdateMilestoneInput,
} from '@/schemas';
import type { Milestone } from '@/types/entities';

export interface MilestoneListOptions {
  projectId?: string;
  includeDeleted?: boolean;
}

export async function listMilestones(options: MilestoneListOptions = {}): Promise<Milestone[]> {
  const userId = await getCurrentUserId();
  let query = supabase
    .from('milestones')
    .select('*')
    .eq('user_id', userId)
    .order('sort_order', { ascending: true });

  if (options.projectId) query = query.eq('project_id', options.projectId);
  query = applySoftDeleteFilter(query, options.includeDeleted);
  return throwOnErrorList(await query);
}

export async function getMilestoneById(id: string, includeDeleted = false): Promise<Milestone> {
  const userId = await getCurrentUserId();
  let query = supabase.from('milestones').select('*').eq('id', id).eq('user_id', userId);
  if (!includeDeleted) query = query.is('deleted_at', null);
  return throwOnErrorSingle(await query.maybeSingle());
}

export async function createMilestone(input: CreateMilestoneInput): Promise<Milestone> {
  const userId = await getCurrentUserId();
  const payload = createMilestoneSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('milestones')
      .insert({ ...payload, user_id: userId })
      .select('*')
      .single(),
  );
}

export async function updateMilestone(id: string, input: UpdateMilestoneInput): Promise<Milestone> {
  const userId = await getCurrentUserId();
  const payload = updateMilestoneSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('milestones')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteMilestone(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('milestones')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

export async function restoreMilestone(id: string): Promise<Milestone> {
  const userId = await getCurrentUserId();
  return throwOnErrorSingle(
    await supabase
      .from('milestones')
      .update({ deleted_at: null })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single(),
  );
}
