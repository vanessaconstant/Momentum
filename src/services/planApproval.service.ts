import { ServiceError } from '@/lib/serviceUtils';
import { supabase } from '@/lib/supabase';
import {
  parsePlanApprovalResponse,
  type PlanApprovalSuccess,
} from '@/schemas/planApproval';

export class PlanApprovalError extends ServiceError {
  readonly errorCode: string;

  constructor(message: string, errorCode: string) {
    super(message, errorCode);
    this.name = 'PlanApprovalError';
    this.errorCode = errorCode;
  }
}

export async function approvePlanDraft(draftId: string): Promise<PlanApprovalSuccess> {
  const { data, error } = await supabase.functions.invoke('approve-plan', {
    body: { draft_id: draftId },
  });

  if (error) {
    throw new PlanApprovalError(error.message, 'EDGE_FUNCTION_ERROR');
  }

  if (!data) {
    throw new PlanApprovalError('No response from approval service', 'EDGE_FUNCTION_EMPTY');
  }

  const parsed = parsePlanApprovalResponse(data);

  if (!parsed.success) {
    throw new PlanApprovalError(parsed.message, parsed.error);
  }

  return parsed;
}
