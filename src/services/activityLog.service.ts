import { supabase } from '@/lib/supabase';
import { getCurrentUserId, throwOnErrorList, throwOnErrorSingle, throwOnErrorVoid, toJson } from '@/lib/serviceUtils';
import { createActivityLogSchema, type CreateActivityLogInput } from '@/schemas';
import type { ActivityLogEntry } from '@/types/entities';

export interface ActivityLogListOptions {
  resourceType?: string;
  resourceId?: string;
  limit?: number;
}

export async function listActivityLog(
  options: ActivityLogListOptions = {},
): Promise<ActivityLogEntry[]> {
  const userId = await getCurrentUserId();
  let query = supabase
    .from('activity_log')
    .select('*')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (options.resourceType) query = query.eq('resource_type', options.resourceType);
  if (options.resourceId) query = query.eq('resource_id', options.resourceId);
  if (options.limit) query = query.limit(options.limit);

  return throwOnErrorList(await query);
}

export async function getActivityLogById(id: string): Promise<ActivityLogEntry> {
  const userId = await getCurrentUserId();
  return throwOnErrorSingle(
    await supabase
      .from('activity_log')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .maybeSingle(),
  );
}

export async function createActivityLog(input: CreateActivityLogInput): Promise<ActivityLogEntry> {
  const userId = await getCurrentUserId();
  const payload = createActivityLogSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('activity_log')
      .insert({ ...payload, user_id: userId, metadata: toJson(payload.metadata) ?? {} })
      .select('*')
      .single(),
  );
}

// Activity log is append-oriented; soft delete for audit correction only
export async function softDeleteActivityLog(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('activity_log')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

export async function restoreActivityLog(id: string): Promise<ActivityLogEntry> {
  const userId = await getCurrentUserId();
  return throwOnErrorSingle(
    await supabase
      .from('activity_log')
      .update({ deleted_at: null })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single(),
  );
}
