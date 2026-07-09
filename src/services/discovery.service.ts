import {
  classifyDreamDomain,
  createEmptyDiscoveryState,
  discoveryStateToJson,
  normalizeDiscoveryResponse,
  parseDiscoveryState,
} from '@/features/dream/discoveryState';
import { getFallbackDiscoveryQuestions } from '@/features/dream/fallbackDiscoveryQuestions';
import { getPlanDraftById } from '@/services/drafts.service';
import { fromPostgrestError, getCurrentUserId, ServiceError, toJson } from '@/lib/serviceUtils';
import { supabase } from '@/lib/supabase';
import type { DiscoveryQuestionsResponse, DiscoveryState } from '@/types/discovery';
import type { PlanDraft } from '@/types/entities';

export interface FetchDiscoveryQuestionsInput {
  draft_id: string;
  dream_text: string;
  dream_category?: string | null;
}

export async function fetchDiscoveryQuestionsFromEdge(
  input: FetchDiscoveryQuestionsInput,
): Promise<DiscoveryQuestionsResponse> {
  const { data, error } = await supabase.functions.invoke('generate-discovery-questions', {
    body: input,
  });

  if (error) {
    throw new ServiceError(error.message, 'EDGE_FUNCTION_ERROR');
  }

  if (!data) {
    throw new ServiceError('No response from discovery questions service', 'EDGE_FUNCTION_EMPTY');
  }

  if (typeof data === 'object' && data !== null && 'error' in data) {
    const message =
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : 'Discovery questions request failed';
    throw new ServiceError(message, 'EDGE_FUNCTION_FAILED');
  }

  return normalizeDiscoveryResponse(data);
}

export function getFallbackDiscoveryResponse(
  dreamText: string,
  dreamCategory?: string | null,
): DiscoveryQuestionsResponse {
  const domain = classifyDreamDomain(dreamText, dreamCategory);
  return {
    domain,
    questions: getFallbackDiscoveryQuestions(domain),
  };
}

export async function loadOrFetchDiscoveryQuestions(
  draft: PlanDraft,
): Promise<{ state: DiscoveryState; fromCache: boolean }> {
  const existing = parseDiscoveryState(draft.raw_discovery_answers);
  if (existing?.questions.length) {
    return { state: existing, fromCache: true };
  }

  let response: DiscoveryQuestionsResponse;
  let source: DiscoveryState['source'] = 'edge_function';

  try {
    response = await fetchDiscoveryQuestionsFromEdge({
      draft_id: draft.id,
      dream_text: draft.dream_text,
      dream_category: draft.dream_category,
    });
  } catch {
    response = getFallbackDiscoveryResponse(draft.dream_text, draft.dream_category);
    source = 'fallback';
  }

  const state = createEmptyDiscoveryState(response, source);
  const saved = await saveDiscoveryState(draft.id, state);
  return { state: saved, fromCache: false };
}

export async function saveDiscoveryState(
  draftId: string,
  state: DiscoveryState,
): Promise<DiscoveryState> {
  await getCurrentUserId();

  const { data, error } = await supabase
    .from('plan_drafts')
    .update({
      raw_discovery_answers: toJson(discoveryStateToJson(state)),
      dream_category: state.domain,
      current_step: state.completed_at ? 'discovery_completed' : 'discovery_in_progress',
    })
    .eq('id', draftId)
    .select('*')
    .single();

  if (error) throw fromPostgrestError(error);
  if (!data) throw new ServiceError('Failed to save discovery answers', 'SAVE_FAILED');

  const parsed = parseDiscoveryState(data.raw_discovery_answers);
  if (!parsed) throw new ServiceError('Saved discovery state is invalid', 'INVALID_STATE');
  return parsed;
}

export async function resumeDiscoveryDraft(draftId: string): Promise<DiscoveryState> {
  const draft = await getPlanDraftById(draftId);
  const existing = parseDiscoveryState(draft.raw_discovery_answers);
  if (existing?.questions.length) return existing;
  const { state } = await loadOrFetchDiscoveryQuestions(draft);
  return state;
}
