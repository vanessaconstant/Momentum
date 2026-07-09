import { supabase } from '@/lib/supabase';
import {
  applySoftDeleteFilter,
  getCurrentUserId,
  throwOnErrorList,
  throwOnErrorSingle,
  throwOnErrorVoid,
} from '@/lib/serviceUtils';
import { createNoteSchema, updateNoteSchema, type CreateNoteInput, type UpdateNoteInput } from '@/schemas';
import type { Note } from '@/types/entities';

export interface NoteListOptions {
  goalId?: string;
  projectId?: string;
  taskId?: string;
  includeDeleted?: boolean;
}

export async function listNotes(options: NoteListOptions = {}): Promise<Note[]> {
  const userId = await getCurrentUserId();
  let query = supabase
    .from('notes')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (options.goalId) query = query.eq('goal_id', options.goalId);
  if (options.projectId) query = query.eq('project_id', options.projectId);
  if (options.taskId) query = query.eq('task_id', options.taskId);
  query = applySoftDeleteFilter(query, options.includeDeleted);
  return throwOnErrorList(await query);
}

export async function getNoteById(id: string, includeDeleted = false): Promise<Note> {
  const userId = await getCurrentUserId();
  let query = supabase.from('notes').select('*').eq('id', id).eq('user_id', userId);
  if (!includeDeleted) query = query.is('deleted_at', null);
  return throwOnErrorSingle(await query.maybeSingle());
}

export async function createNote(input: CreateNoteInput): Promise<Note> {
  const userId = await getCurrentUserId();
  const payload = createNoteSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('notes')
      .insert({ ...payload, user_id: userId })
      .select('*')
      .single(),
  );
}

export async function updateNote(id: string, input: UpdateNoteInput): Promise<Note> {
  const userId = await getCurrentUserId();
  const payload = updateNoteSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('notes')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteNote(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('notes')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

export async function restoreNote(id: string): Promise<Note> {
  const userId = await getCurrentUserId();
  return throwOnErrorSingle(
    await supabase
      .from('notes')
      .update({ deleted_at: null })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single(),
  );
}
