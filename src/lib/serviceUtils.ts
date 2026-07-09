import type { AuthError, PostgrestError } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';
import type { Json } from '@/types/supabase';

export class ServiceError extends Error {
  readonly code?: string;
  readonly details?: string;
  readonly hint?: string;

  constructor(message: string, code?: string, details?: string, hint?: string) {
    super(message);
    this.name = 'ServiceError';
    this.code = code;
    this.details = details;
    this.hint = hint;
  }
}

export function fromPostgrestError(error: PostgrestError): ServiceError {
  return new ServiceError(error.message, error.code, error.details, error.hint);
}

export function fromAuthError(error: AuthError): ServiceError {
  return new ServiceError(error.message, error.code);
}

export function toJson(value: Record<string, unknown> | null | undefined): Json | undefined {
  if (value === undefined) return undefined;
  return value as Json;
}

export function throwOnError<T>(result: { data: T | null; error: PostgrestError | null }): T {
  if (result.error) throw fromPostgrestError(result.error);
  if (result.data === null) {
    throw new ServiceError('Unexpected null response', 'NULL_RESPONSE');
  }
  return result.data;
}

export function throwOnErrorVoid(result: { error: PostgrestError | null }): void {
  if (result.error) throw fromPostgrestError(result.error);
}

export function throwOnErrorList<T>(
  result: { data: T[] | null; error: PostgrestError | null },
): T[] {
  if (result.error) throw fromPostgrestError(result.error);
  return result.data ?? [];
}

export function throwOnErrorSingle<T>(
  result: { data: T | null; error: PostgrestError | null },
  notFoundMessage = 'Record not found',
): T {
  if (result.error) throw fromPostgrestError(result.error);
  if (result.data === null) throw new ServiceError(notFoundMessage, 'NOT_FOUND');
  return result.data;
}

export async function getCurrentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw fromAuthError(error);
  if (!data.user) throw new ServiceError('Not authenticated', 'AUTH_REQUIRED');
  return data.user.id;
}

export interface ListOptions {
  includeDeleted?: boolean;
}

export function applySoftDeleteFilter<T extends { is: (col: string, val: null) => T }>(
  query: T,
  includeDeleted?: boolean,
): T {
  if (!includeDeleted) return query.is('deleted_at', null);
  return query;
}
