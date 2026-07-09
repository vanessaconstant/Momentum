import { supabase } from '@/lib/supabase';
import {
  applySoftDeleteFilter,
  getCurrentUserId,
  throwOnErrorList,
  throwOnErrorSingle,
  throwOnErrorVoid,
} from '@/lib/serviceUtils';
import {
  createCalendarEventSchema,
  updateCalendarEventSchema,
  type CreateCalendarEventInput,
  type UpdateCalendarEventInput,
} from '@/schemas';
import type { CalendarEvent } from '@/types/entities';

export interface CalendarEventListOptions {
  startAt?: string;
  endAt?: string;
  includeDeleted?: boolean;
}

export async function listCalendarEvents(
  options: CalendarEventListOptions = {},
): Promise<CalendarEvent[]> {
  const userId = await getCurrentUserId();
  let query = supabase
    .from('calendar_events')
    .select('*')
    .eq('user_id', userId)
    .order('start_at', { ascending: true });

  if (options.startAt) query = query.gte('start_at', options.startAt);
  if (options.endAt) query = query.lte('start_at', options.endAt);
  query = applySoftDeleteFilter(query, options.includeDeleted);
  return throwOnErrorList(await query);
}

export async function getCalendarEventById(
  id: string,
  includeDeleted = false,
): Promise<CalendarEvent> {
  const userId = await getCurrentUserId();
  let query = supabase.from('calendar_events').select('*').eq('id', id).eq('user_id', userId);
  if (!includeDeleted) query = query.is('deleted_at', null);
  return throwOnErrorSingle(await query.maybeSingle());
}

export async function createCalendarEvent(input: CreateCalendarEventInput): Promise<CalendarEvent> {
  const userId = await getCurrentUserId();
  const payload = createCalendarEventSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('calendar_events')
      .insert({ ...payload, user_id: userId })
      .select('*')
      .single(),
  );
}

export async function updateCalendarEvent(
  id: string,
  input: UpdateCalendarEventInput,
): Promise<CalendarEvent> {
  const userId = await getCurrentUserId();
  const payload = updateCalendarEventSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('calendar_events')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteCalendarEvent(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('calendar_events')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

export async function restoreCalendarEvent(id: string): Promise<CalendarEvent> {
  const userId = await getCurrentUserId();
  return throwOnErrorSingle(
    await supabase
      .from('calendar_events')
      .update({ deleted_at: null })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single(),
  );
}
