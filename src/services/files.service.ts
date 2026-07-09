import { supabase } from '@/lib/supabase';
import {
  applySoftDeleteFilter,
  getCurrentUserId,
  throwOnErrorList,
  throwOnErrorSingle,
  throwOnErrorVoid,
} from '@/lib/serviceUtils';
import {
  createFileAssetSchema,
  updateFileAssetSchema,
  type CreateFileAssetInput,
  type UpdateFileAssetInput,
} from '@/schemas';
import type { FileAsset } from '@/types/entities';

export async function listFileAssets(options: FileAssetListOptions = {}): Promise<FileAsset[]> {
  const userId = await getCurrentUserId();
  let query = supabase
    .from('file_assets')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  query = applySoftDeleteFilter(query, options.includeDeleted);
  return throwOnErrorList(await query);
}

export async function listFileAssetsForTask(taskId: string): Promise<FileAsset[]> {
  const userId = await getCurrentUserId();
  return throwOnErrorList(
    await supabase
      .from('file_assets')
      .select('*')
      .eq('user_id', userId)
      .eq('task_id', taskId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false }),
  );
}

export interface FileAssetListOptions {
  includeDeleted?: boolean;
}

export async function getFileAssetById(id: string, includeDeleted = false): Promise<FileAsset> {
  const userId = await getCurrentUserId();
  let query = supabase.from('file_assets').select('*').eq('id', id).eq('user_id', userId);
  if (!includeDeleted) query = query.is('deleted_at', null);
  return throwOnErrorSingle(await query.maybeSingle());
}

export async function createFileAsset(input: CreateFileAssetInput): Promise<FileAsset> {
  const userId = await getCurrentUserId();
  const payload = createFileAssetSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('file_assets')
      .insert({ ...payload, user_id: userId })
      .select('*')
      .single(),
  );
}

export async function updateFileAsset(id: string, input: UpdateFileAssetInput): Promise<FileAsset> {
  const userId = await getCurrentUserId();
  const payload = updateFileAssetSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('file_assets')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteFileAsset(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('file_assets')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

export async function restoreFileAsset(id: string): Promise<FileAsset> {
  const userId = await getCurrentUserId();
  return throwOnErrorSingle(
    await supabase
      .from('file_assets')
      .update({ deleted_at: null })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single(),
  );
}
