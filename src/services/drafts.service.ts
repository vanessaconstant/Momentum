import { supabase } from '@/lib/supabase';
import {
  applySoftDeleteFilter,
  getCurrentUserId,
  throwOnErrorList,
  throwOnErrorSingle,
  throwOnErrorVoid,
  toJson,
} from '@/lib/serviceUtils';
import {
  createDraftCalendarEventSchema,
  createDraftGoalSchema,
  createDraftHabitSchema,
  createDraftMilestoneSchema,
  createDraftProjectSchema,
  createDraftRoutineSchema,
  createDraftRoutineStepSchema,
  createDraftTaskSchema,
  createPlanDraftSchema,
  updateDraftCalendarEventSchema,
  updateDraftGoalSchema,
  updateDraftHabitSchema,
  updateDraftMilestoneSchema,
  updateDraftProjectSchema,
  updateDraftRoutineSchema,
  updateDraftRoutineStepSchema,
  updateDraftTaskSchema,
  updatePlanDraftSchema,
  type CreateDraftCalendarEventInput,
  type CreateDraftGoalInput,
  type CreateDraftHabitInput,
  type CreateDraftMilestoneInput,
  type CreateDraftProjectInput,
  type CreateDraftRoutineInput,
  type CreateDraftRoutineStepInput,
  type CreateDraftTaskInput,
  type CreatePlanDraftInput,
  type UpdateDraftCalendarEventInput,
  type UpdateDraftGoalInput,
  type UpdateDraftHabitInput,
  type UpdateDraftMilestoneInput,
  type UpdateDraftProjectInput,
  type UpdateDraftRoutineInput,
  type UpdateDraftRoutineStepInput,
  type UpdateDraftTaskInput,
  type UpdatePlanDraftInput,
} from '@/schemas';
import type {
  DraftCalendarEvent,
  DraftGoal,
  DraftHabit,
  DraftMilestone,
  DraftProject,
  DraftRoutine,
  DraftRoutineStep,
  DraftTask,
  PlanDraft,
} from '@/types/entities';

function withDraftJson<T extends { raw_ai_payload?: Record<string, unknown> | null | undefined }>(
  payload: T,
) {
  const { raw_ai_payload, ...rest } = payload;
  return {
    ...rest,
    ...(raw_ai_payload !== undefined ? { raw_ai_payload: toJson(raw_ai_payload) } : {}),
  };
}

export interface PlanDraftListOptions {
  status?: PlanDraft['status'];
  includeDeleted?: boolean;
}

export interface DraftEntitiesBundle {
  goals: DraftGoal[];
  projects: DraftProject[];
  milestones: DraftMilestone[];
  tasks: DraftTask[];
  habits: DraftHabit[];
  routines: DraftRoutine[];
  routineSteps: DraftRoutineStep[];
  calendarEvents: DraftCalendarEvent[];
}

// --- plan_drafts ---

export async function listPlanDrafts(options: PlanDraftListOptions = {}): Promise<PlanDraft[]> {
  const userId = await getCurrentUserId();
  let query = supabase
    .from('plan_drafts')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (options.status) query = query.eq('status', options.status);
  query = applySoftDeleteFilter(query, options.includeDeleted);
  return throwOnErrorList(await query);
}

export async function getPlanDraftById(id: string, includeDeleted = false): Promise<PlanDraft> {
  const userId = await getCurrentUserId();
  let query = supabase.from('plan_drafts').select('*').eq('id', id).eq('user_id', userId);
  if (!includeDeleted) query = query.is('deleted_at', null);
  return throwOnErrorSingle(await query.maybeSingle());
}

export async function createPlanDraft(input: CreatePlanDraftInput): Promise<PlanDraft> {
  const userId = await getCurrentUserId();
  const payload = createPlanDraftSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('plan_drafts')
      .insert({
        ...payload,
        user_id: userId,
        raw_discovery_answers: toJson(payload.raw_discovery_answers ?? null),
        raw_ai_payload: toJson(payload.raw_ai_payload ?? null),
      })
      .select('*')
      .single(),
  );
}

export async function updatePlanDraft(id: string, input: UpdatePlanDraftInput): Promise<PlanDraft> {
  const userId = await getCurrentUserId();
  const payload = updatePlanDraftSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('plan_drafts')
      .update({
        ...payload,
        raw_discovery_answers:
          payload.raw_discovery_answers !== undefined
            ? toJson(payload.raw_discovery_answers)
            : undefined,
        raw_ai_payload:
          payload.raw_ai_payload !== undefined ? toJson(payload.raw_ai_payload) : undefined,
      })
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeletePlanDraft(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('plan_drafts')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

export async function restorePlanDraft(id: string): Promise<PlanDraft> {
  const userId = await getCurrentUserId();
  return throwOnErrorSingle(
    await supabase
      .from('plan_drafts')
      .update({ deleted_at: null })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single(),
  );
}

export async function getDraftEntities(draftId: string): Promise<DraftEntitiesBundle> {
  const userId = await getCurrentUserId();
  await getPlanDraftById(draftId);

  const base = { draft_id: draftId, user_id: userId };

  const [goals, projects, milestones, tasks, habits, routines, routineSteps, calendarEvents] =
    await Promise.all([
      throwOnErrorList(
        await supabase
          .from('draft_goals')
          .select('*')
          .match(base)
          .is('deleted_at', null)
          .order('sort_order'),
      ),
      throwOnErrorList(
        await supabase
          .from('draft_projects')
          .select('*')
          .match(base)
          .is('deleted_at', null)
          .order('sort_order'),
      ),
      throwOnErrorList(
        await supabase
          .from('draft_milestones')
          .select('*')
          .match(base)
          .is('deleted_at', null)
          .order('sort_order'),
      ),
      throwOnErrorList(
        await supabase
          .from('draft_tasks')
          .select('*')
          .match(base)
          .is('deleted_at', null)
          .order('sort_order'),
      ),
      throwOnErrorList(
        await supabase
          .from('draft_habits')
          .select('*')
          .match(base)
          .is('deleted_at', null)
          .order('sort_order'),
      ),
      throwOnErrorList(
        await supabase
          .from('draft_routines')
          .select('*')
          .match(base)
          .is('deleted_at', null)
          .order('sort_order'),
      ),
      throwOnErrorList(
        await supabase
          .from('draft_routine_steps')
          .select('*')
          .match(base)
          .is('deleted_at', null)
          .order('sort_order'),
      ),
      throwOnErrorList(
        await supabase
          .from('draft_calendar_events')
          .select('*')
          .match(base)
          .is('deleted_at', null)
          .order('sort_order'),
      ),
    ]);

  return { goals, projects, milestones, tasks, habits, routines, routineSteps, calendarEvents };
}

// --- draft_goals ---

export async function listDraftGoals(draftId: string): Promise<DraftGoal[]> {
  const userId = await getCurrentUserId();
  return throwOnErrorList(
    await supabase
      .from('draft_goals')
      .select('*')
      .eq('draft_id', draftId)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('sort_order'),
  );
}

export async function createDraftGoal(
  draftId: string,
  input: CreateDraftGoalInput,
): Promise<DraftGoal> {
  const userId = await getCurrentUserId();
  const payload = createDraftGoalSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('draft_goals')
      .insert({ ...withDraftJson(payload), draft_id: draftId, user_id: userId })
      .select('*')
      .single(),
  );
}

export async function updateDraftGoal(id: string, input: UpdateDraftGoalInput): Promise<DraftGoal> {
  const userId = await getCurrentUserId();
  const payload = updateDraftGoalSchema.parse({ ...input, user_edited: true });
  return throwOnErrorSingle(
    await supabase
      .from('draft_goals')
      .update(withDraftJson(payload))
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteDraftGoal(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('draft_goals')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

// --- draft_projects ---

export async function listDraftProjects(draftId: string): Promise<DraftProject[]> {
  const userId = await getCurrentUserId();
  return throwOnErrorList(
    await supabase
      .from('draft_projects')
      .select('*')
      .eq('draft_id', draftId)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('sort_order'),
  );
}

export async function createDraftProject(
  draftId: string,
  input: CreateDraftProjectInput,
): Promise<DraftProject> {
  const userId = await getCurrentUserId();
  const payload = createDraftProjectSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('draft_projects')
      .insert({ ...withDraftJson(payload), draft_id: draftId, user_id: userId })
      .select('*')
      .single(),
  );
}

export async function updateDraftProject(
  id: string,
  input: UpdateDraftProjectInput,
): Promise<DraftProject> {
  const userId = await getCurrentUserId();
  const payload = updateDraftProjectSchema.parse({ ...input, user_edited: true });
  return throwOnErrorSingle(
    await supabase
      .from('draft_projects')
      .update(withDraftJson(payload))
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteDraftProject(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('draft_projects')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

// --- draft_milestones ---

export async function listDraftMilestones(draftId: string): Promise<DraftMilestone[]> {
  const userId = await getCurrentUserId();
  return throwOnErrorList(
    await supabase
      .from('draft_milestones')
      .select('*')
      .eq('draft_id', draftId)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('sort_order'),
  );
}

export async function createDraftMilestone(
  draftId: string,
  input: CreateDraftMilestoneInput,
): Promise<DraftMilestone> {
  const userId = await getCurrentUserId();
  const payload = createDraftMilestoneSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('draft_milestones')
      .insert({ ...withDraftJson(payload), draft_id: draftId, user_id: userId })
      .select('*')
      .single(),
  );
}

export async function updateDraftMilestone(
  id: string,
  input: UpdateDraftMilestoneInput,
): Promise<DraftMilestone> {
  const userId = await getCurrentUserId();
  const payload = updateDraftMilestoneSchema.parse({ ...input, user_edited: true });
  return throwOnErrorSingle(
    await supabase
      .from('draft_milestones')
      .update(withDraftJson(payload))
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteDraftMilestone(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('draft_milestones')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

// --- draft_tasks ---

export async function listDraftTasks(draftId: string): Promise<DraftTask[]> {
  const userId = await getCurrentUserId();
  return throwOnErrorList(
    await supabase
      .from('draft_tasks')
      .select('*')
      .eq('draft_id', draftId)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('sort_order'),
  );
}

export async function createDraftTask(
  draftId: string,
  input: CreateDraftTaskInput,
): Promise<DraftTask> {
  const userId = await getCurrentUserId();
  const payload = createDraftTaskSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('draft_tasks')
      .insert({ ...withDraftJson(payload), draft_id: draftId, user_id: userId })
      .select('*')
      .single(),
  );
}

export async function updateDraftTask(id: string, input: UpdateDraftTaskInput): Promise<DraftTask> {
  const userId = await getCurrentUserId();
  const payload = updateDraftTaskSchema.parse({ ...input, user_edited: true });
  return throwOnErrorSingle(
    await supabase
      .from('draft_tasks')
      .update(withDraftJson(payload))
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteDraftTask(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('draft_tasks')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

// --- draft_habits ---

export async function listDraftHabits(draftId: string): Promise<DraftHabit[]> {
  const userId = await getCurrentUserId();
  return throwOnErrorList(
    await supabase
      .from('draft_habits')
      .select('*')
      .eq('draft_id', draftId)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('sort_order'),
  );
}

export async function createDraftHabit(
  draftId: string,
  input: CreateDraftHabitInput,
): Promise<DraftHabit> {
  const userId = await getCurrentUserId();
  const payload = createDraftHabitSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('draft_habits')
      .insert({ ...withDraftJson(payload), draft_id: draftId, user_id: userId })
      .select('*')
      .single(),
  );
}

export async function updateDraftHabit(
  id: string,
  input: UpdateDraftHabitInput,
): Promise<DraftHabit> {
  const userId = await getCurrentUserId();
  const payload = updateDraftHabitSchema.parse({ ...input, user_edited: true });
  return throwOnErrorSingle(
    await supabase
      .from('draft_habits')
      .update(withDraftJson(payload))
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteDraftHabit(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('draft_habits')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

// --- draft_routines ---

export async function listDraftRoutines(draftId: string): Promise<DraftRoutine[]> {
  const userId = await getCurrentUserId();
  return throwOnErrorList(
    await supabase
      .from('draft_routines')
      .select('*')
      .eq('draft_id', draftId)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('sort_order'),
  );
}

export async function createDraftRoutine(
  draftId: string,
  input: CreateDraftRoutineInput,
): Promise<DraftRoutine> {
  const userId = await getCurrentUserId();
  const payload = createDraftRoutineSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('draft_routines')
      .insert({ ...withDraftJson(payload), draft_id: draftId, user_id: userId })
      .select('*')
      .single(),
  );
}

export async function updateDraftRoutine(
  id: string,
  input: UpdateDraftRoutineInput,
): Promise<DraftRoutine> {
  const userId = await getCurrentUserId();
  const payload = updateDraftRoutineSchema.parse({ ...input, user_edited: true });
  return throwOnErrorSingle(
    await supabase
      .from('draft_routines')
      .update(withDraftJson(payload))
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteDraftRoutine(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('draft_routines')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

// --- draft_routine_steps ---

export async function listDraftRoutineSteps(draftId: string): Promise<DraftRoutineStep[]> {
  const userId = await getCurrentUserId();
  return throwOnErrorList(
    await supabase
      .from('draft_routine_steps')
      .select('*')
      .eq('draft_id', draftId)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('sort_order'),
  );
}

export async function createDraftRoutineStep(
  draftId: string,
  input: CreateDraftRoutineStepInput,
): Promise<DraftRoutineStep> {
  const userId = await getCurrentUserId();
  const payload = createDraftRoutineStepSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('draft_routine_steps')
      .insert({ ...withDraftJson(payload), draft_id: draftId, user_id: userId })
      .select('*')
      .single(),
  );
}

export async function updateDraftRoutineStep(
  id: string,
  input: UpdateDraftRoutineStepInput,
): Promise<DraftRoutineStep> {
  const userId = await getCurrentUserId();
  const payload = updateDraftRoutineStepSchema.parse({ ...input, user_edited: true });
  return throwOnErrorSingle(
    await supabase
      .from('draft_routine_steps')
      .update(withDraftJson(payload))
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteDraftRoutineStep(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('draft_routine_steps')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}

// --- draft_calendar_events ---

export async function listDraftCalendarEvents(draftId: string): Promise<DraftCalendarEvent[]> {
  const userId = await getCurrentUserId();
  return throwOnErrorList(
    await supabase
      .from('draft_calendar_events')
      .select('*')
      .eq('draft_id', draftId)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('sort_order'),
  );
}

export async function createDraftCalendarEvent(
  draftId: string,
  input: CreateDraftCalendarEventInput,
): Promise<DraftCalendarEvent> {
  const userId = await getCurrentUserId();
  const payload = createDraftCalendarEventSchema.parse(input);
  return throwOnErrorSingle(
    await supabase
      .from('draft_calendar_events')
      .insert({ ...withDraftJson(payload), draft_id: draftId, user_id: userId })
      .select('*')
      .single(),
  );
}

export async function updateDraftCalendarEvent(
  id: string,
  input: UpdateDraftCalendarEventInput,
): Promise<DraftCalendarEvent> {
  const userId = await getCurrentUserId();
  const payload = updateDraftCalendarEventSchema.parse({ ...input, user_edited: true });
  return throwOnErrorSingle(
    await supabase
      .from('draft_calendar_events')
      .update(withDraftJson(payload))
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .select('*')
      .single(),
  );
}

export async function softDeleteDraftCalendarEvent(id: string): Promise<void> {
  const userId = await getCurrentUserId();
  throwOnErrorVoid(
    await supabase
      .from('draft_calendar_events')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId),
  );
}
