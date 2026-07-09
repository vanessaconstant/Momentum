import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

interface RequestBody {
  draft_id: string;
}

interface DraftEntitiesBundle {
  goals: { temp_id: string }[];
  projects: unknown[];
  milestones: unknown[];
  tasks: unknown[];
  habits: unknown[];
  routines: unknown[];
  routineSteps: unknown[];
  calendarEvents: unknown[];
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const ERROR_MESSAGES: Record<string, string> = {
  UNAUTHORIZED: 'You must be signed in to approve a plan.',
  DRAFT_NOT_FOUND: 'We could not find that draft plan.',
  ALREADY_APPROVED: 'This plan has already been approved.',
  DRAFT_NOT_READY: 'This plan is not ready to approve yet. Finish reviewing it first.',
  MISSING_GOAL: 'Your plan needs at least one goal before approval.',
  INVALID_PROJECT_PARENT: 'A project could not be linked to its goal.',
  INVALID_MILESTONE_PARENT: 'A milestone could not be linked to its project.',
  INVALID_ROUTINE_STEP_PARENT: 'A routine step could not be linked to its routine.',
};

function friendlyError(code: string, fallback?: string): string {
  return ERROR_MESSAGES[code] ?? fallback ?? 'Approval failed. Please try again.';
}

async function loadDraftEntities(
  supabase: ReturnType<typeof createClient>,
  draftId: string,
  userId: string,
): Promise<DraftEntitiesBundle> {
  const base = { draft_id: draftId, user_id: userId };

  const [
    goalsRes,
    projectsRes,
    milestonesRes,
    tasksRes,
    habitsRes,
    routinesRes,
    routineStepsRes,
    calendarEventsRes,
  ] = await Promise.all([
    supabase.from('draft_goals').select('temp_id').match(base).is('deleted_at', null),
    supabase.from('draft_projects').select('temp_id').match(base).is('deleted_at', null),
    supabase.from('draft_milestones').select('temp_id').match(base).is('deleted_at', null),
    supabase.from('draft_tasks').select('temp_id').match(base).is('deleted_at', null),
    supabase.from('draft_habits').select('temp_id').match(base).is('deleted_at', null),
    supabase.from('draft_routines').select('temp_id').match(base).is('deleted_at', null),
    supabase.from('draft_routine_steps').select('temp_id').match(base).is('deleted_at', null),
    supabase.from('draft_calendar_events').select('temp_id').match(base).is('deleted_at', null),
  ]);

  const firstError =
    goalsRes.error ??
    projectsRes.error ??
    milestonesRes.error ??
    tasksRes.error ??
    habitsRes.error ??
    routinesRes.error ??
    routineStepsRes.error ??
    calendarEventsRes.error;

  if (firstError) {
    throw new Error(firstError.message);
  }

  return {
    goals: goalsRes.data ?? [],
    projects: projectsRes.data ?? [],
    milestones: milestonesRes.data ?? [],
    tasks: tasksRes.data ?? [],
    habits: habitsRes.data ?? [],
    routines: routinesRes.data ?? [],
    routineSteps: routineStepsRes.data ?? [],
    calendarEvents: calendarEventsRes.data ?? [],
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ success: false, error: 'UNAUTHORIZED', message: friendlyError('UNAUTHORIZED') }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const body = (await req.json()) as RequestBody;
    if (!body.draft_id) {
      return new Response(
        JSON.stringify({ success: false, error: 'INVALID_REQUEST', message: 'draft_id is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } },
    );

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return new Response(
        JSON.stringify({ success: false, error: 'UNAUTHORIZED', message: friendlyError('UNAUTHORIZED') }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const { data: draft, error: draftError } = await supabase
      .from('plan_drafts')
      .select('id, user_id, status, current_step, approved_at')
      .eq('id', body.draft_id)
      .eq('user_id', user.id)
      .is('deleted_at', null)
      .maybeSingle();

    if (draftError || !draft) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'DRAFT_NOT_FOUND',
          message: friendlyError('DRAFT_NOT_FOUND'),
        }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    if (draft.status === 'approved' || draft.approved_at) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'ALREADY_APPROVED',
          message: friendlyError('ALREADY_APPROVED'),
        }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    if (draft.current_step !== 'review_ready') {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'DRAFT_NOT_READY',
          message: friendlyError('DRAFT_NOT_READY'),
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const entities = await loadDraftEntities(supabase, body.draft_id, user.id);

    if (entities.goals.length === 0) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'MISSING_GOAL',
          message: friendlyError('MISSING_GOAL'),
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const { data: existingMap, error: mapError } = await supabase
      .from('draft_to_production_map')
      .select('id')
      .eq('draft_id', body.draft_id)
      .limit(1);

    if (mapError) {
      return new Response(
        JSON.stringify({ success: false, error: 'LOAD_FAILED', message: mapError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    if (existingMap && existingMap.length > 0) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'ALREADY_APPROVED',
          message: friendlyError('ALREADY_APPROVED'),
        }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const { data: result, error: rpcError } = await supabase.rpc('approve_plan_transaction', {
      p_draft_id: body.draft_id,
    });

    if (rpcError) {
      const code = rpcError.message?.includes('ALREADY_APPROVED')
        ? 'ALREADY_APPROVED'
        : rpcError.message?.includes('DRAFT_NOT_READY')
          ? 'DRAFT_NOT_READY'
          : rpcError.message?.includes('MISSING_GOAL')
            ? 'MISSING_GOAL'
            : rpcError.message?.includes('DRAFT_NOT_FOUND')
              ? 'DRAFT_NOT_FOUND'
              : 'APPROVAL_FAILED';

      return new Response(
        JSON.stringify({
          success: false,
          error: code,
          message: friendlyError(code, rpcError.message),
        }),
        { status: code === 'ALREADY_APPROVED' ? 409 : 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    if (!result || typeof result !== 'object' || !('success' in result)) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'INVALID_RESPONSE',
          message: 'Approval completed with an unexpected response.',
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ success: false, error: 'APPROVAL_FAILED', message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
