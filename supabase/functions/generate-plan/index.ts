import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

type DreamDomain =
  | 'health'
  | 'business'
  | 'learning'
  | 'finance'
  | 'career'
  | 'writing'
  | 'general';

interface RequestBody {
  draft_id: string;
  dream_text: string;
  dream_category?: string | null;
  raw_discovery_answers?: Record<string, unknown> | null;
}

interface PlanEntity {
  temp_id: string;
  title: string;
  description?: string | null;
  sort_order: number;
  ai_generated: true;
}

interface PlanGoal extends PlanEntity {}

interface PlanProject extends PlanEntity {
  goal_temp_id: string;
}

interface PlanMilestone extends PlanEntity {
  project_temp_id: string;
  milestone_type: string;
  target_value?: number | null;
  unit?: string | null;
  weight?: number;
  due_date?: string | null;
}

interface PlanTask extends PlanEntity {
  goal_temp_id?: string | null;
  project_temp_id?: string | null;
  milestone_temp_id?: string | null;
  estimated_minutes?: number | null;
  scheduled_for?: string | null;
}

interface PlanHabit extends PlanEntity {
  goal_temp_id?: string | null;
  project_temp_id?: string | null;
  frequency: string;
}

interface PlanRoutine extends PlanEntity {}

interface PlanRoutineStep extends PlanEntity {
  routine_temp_id: string;
}

interface PlanCalendarEvent extends PlanEntity {
  event_type: string;
  start_at: string;
  end_at?: string | null;
  all_day?: boolean;
  task_temp_id?: string | null;
  habit_temp_id?: string | null;
  routine_temp_id?: string | null;
  notes?: string | null;
}

interface AiPlanResponse {
  goal: PlanGoal;
  projects: PlanProject[];
  milestones: PlanMilestone[];
  tasks: PlanTask[];
  habits: PlanHabit[];
  routines: PlanRoutine[];
  routine_steps: PlanRoutineStep[];
  first_week_calendar_events: PlanCalendarEvent[];
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function classifyDomain(dreamText: string, dreamCategory?: string | null): DreamDomain {
  const valid: DreamDomain[] = [
    'health',
    'business',
    'learning',
    'finance',
    'career',
    'writing',
    'general',
  ];
  const category = dreamCategory?.toLowerCase();
  if (category && valid.includes(category as DreamDomain)) {
    return category as DreamDomain;
  }

  const text = dreamText.toLowerCase();
  if (/\b(weight|pound|fitness|nutrition|workout|exercise|gym|diet|healthy)\b/.test(text)) {
    return 'health';
  }
  if (/\b(business|etsy|online store|startup|entrepreneur|shop|sell)\b/.test(text)) {
    return 'business';
  }
  if (/\b(learn|language|korean|spanish|school|degree|skill|course|study)\b/.test(text)) {
    return 'learning';
  }
  if (/\b(debt|savings|save|house|mortgage|budget|invest|money)\b/.test(text)) {
    return 'finance';
  }
  if (/\b(career|job|promotion|resume|interview|salary|work)\b/.test(text)) {
    return 'career';
  }
  if (/\b(book|write|blog|content|novel|author|publish)\b/.test(text)) {
    return 'writing';
  }
  return 'general';
}

function entity(
  tempId: string,
  title: string,
  sortOrder: number,
  description?: string | null,
): PlanEntity {
  return {
    temp_id: tempId,
    title,
    description: description ?? null,
    sort_order: sortOrder,
    ai_generated: true,
  };
}

function isoAt(daysFromNow: number, hour = 9, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function dateOnly(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

function dueInWeeks(weeks: number): string {
  const d = new Date();
  d.setDate(d.getDate() + weeks * 7);
  return d.toISOString().slice(0, 10);
}

function summarizeDream(dreamText: string): string {
  const trimmed = dreamText.trim();
  if (trimmed.length <= 80) return trimmed;
  return `${trimmed.slice(0, 77)}...`;
}

function getDiscoveryAnswers(raw: Record<string, unknown> | null | undefined): Record<string, unknown> {
  if (!raw || typeof raw !== 'object') return {};
  if ('answers' in raw && raw.answers && typeof raw.answers === 'object' && !Array.isArray(raw.answers)) {
    return raw.answers as Record<string, unknown>;
  }
  return raw;
}

function buildHealthPlan(dreamText: string, answers: Record<string, unknown>): AiPlanResponse {
  const goalTitle = summarizeDream(dreamText);
  const goal = { ...entity('goal-1', goalTitle, 0, 'A sustainable path toward your health dream.'), ...{} };

  const projects: PlanProject[] = [
    { ...entity('project-1', 'Nutrition foundations', 0, 'Build eating habits that support your goal.'), goal_temp_id: 'goal-1' },
    { ...entity('project-2', 'Movement & fitness', 1, 'Start moving in ways that feel doable.'), goal_temp_id: 'goal-1' },
    { ...entity('project-3', 'Mindset & consistency', 2, 'Stay grounded when motivation dips.'), goal_temp_id: 'goal-1' },
  ];

  const milestones: PlanMilestone[] = [
    { ...entity('milestone-1', 'Complete a 2-week food log', 0), project_temp_id: 'project-1', milestone_type: 'checkbox', due_date: dueInWeeks(2) },
    { ...entity('milestone-2', 'Establish 3 go-to healthy meals', 1), project_temp_id: 'project-1', milestone_type: 'count', target_value: 3, unit: 'meals', due_date: dueInWeeks(4) },
    { ...entity('milestone-3', 'Walk 30 minutes, 3x per week', 0), project_temp_id: 'project-2', milestone_type: 'checkbox', due_date: dueInWeeks(3) },
    { ...entity('milestone-4', 'Complete 8 workouts', 1), project_temp_id: 'project-2', milestone_type: 'count', target_value: 8, unit: 'workouts', due_date: dueInWeeks(6) },
    { ...entity('milestone-5', 'Reflect on progress weekly', 0), project_temp_id: 'project-3', milestone_type: 'checkbox', due_date: dueInWeeks(2) },
  ];

  const tasks: PlanTask[] = [
    { ...entity('task-1', 'Plan meals for the week', 0), goal_temp_id: 'goal-1', project_temp_id: 'project-1', milestone_temp_id: 'milestone-1', estimated_minutes: 30, scheduled_for: dateOnly(1) },
    { ...entity('task-2', 'Grocery shop with a list', 1), goal_temp_id: 'goal-1', project_temp_id: 'project-1', milestone_temp_id: 'milestone-1', estimated_minutes: 45, scheduled_for: dateOnly(2) },
    { ...entity('task-3', 'Take a 20-minute walk', 0), goal_temp_id: 'goal-1', project_temp_id: 'project-2', milestone_temp_id: 'milestone-3', estimated_minutes: 20, scheduled_for: dateOnly(1) },
    { ...entity('task-4', 'Choose your first workout routine', 1), goal_temp_id: 'goal-1', project_temp_id: 'project-2', estimated_minutes: 25, scheduled_for: dateOnly(3) },
    { ...entity('task-5', 'Write a short progress reflection', 0), goal_temp_id: 'goal-1', project_temp_id: 'project-3', milestone_temp_id: 'milestone-5', estimated_minutes: 15, scheduled_for: dateOnly(6) },
  ];

  const habits: PlanHabit[] = [
    { ...entity('habit-1', 'Drink a glass of water after waking', 0), goal_temp_id: 'goal-1', project_temp_id: 'project-1', frequency: 'daily' },
    { ...entity('habit-2', 'Evening stretch (5 minutes)', 1), goal_temp_id: 'goal-1', project_temp_id: 'project-2', frequency: 'daily' },
  ];

  const routines: PlanRoutine[] = [
    { ...entity('routine-1', 'Morning wellness routine', 0, 'A gentle start to set the tone for the day.') },
  ];

  const routine_steps: PlanRoutineStep[] = [
    { ...entity('step-1', 'Drink water', 0), routine_temp_id: 'routine-1' },
    { ...entity('step-2', 'Light stretch or mobility', 1), routine_temp_id: 'routine-1' },
    { ...entity('step-3', 'Set one intention for the day', 2), routine_temp_id: 'routine-1' },
  ];

  const first_week_calendar_events: PlanCalendarEvent[] = [
    { ...entity('event-1', 'Plan meals for the week', 0), event_type: 'task', start_at: isoAt(1, 18, 0), end_at: isoAt(1, 18, 30), task_temp_id: 'task-1' },
    { ...entity('event-2', 'Morning wellness routine', 1), event_type: 'routine', start_at: isoAt(0, 7, 0), end_at: isoAt(0, 7, 15), routine_temp_id: 'routine-1' },
    { ...entity('event-3', '20-minute walk', 2), event_type: 'task', start_at: isoAt(1, 17, 0), end_at: isoAt(1, 17, 20), task_temp_id: 'task-3' },
    { ...entity('event-4', 'Drink water after waking', 3), event_type: 'habit', start_at: isoAt(0, 7, 0), habit_temp_id: 'habit-1' },
    { ...entity('event-5', 'Weekly reflection', 4), event_type: 'task', start_at: isoAt(6, 10, 0), end_at: isoAt(6, 10, 15), task_temp_id: 'task-5' },
  ];

  void answers;
  return { goal, projects, milestones, tasks, habits, routines, routine_steps, first_week_calendar_events };
}

function buildBusinessPlan(dreamText: string, answers: Record<string, unknown>): AiPlanResponse {
  const goal = { ...entity('goal-1', summarizeDream(dreamText), 0, 'Launch and grow your business dream step by step.') };

  const projects: PlanProject[] = [
    { ...entity('project-1', 'Offer & positioning', 0), goal_temp_id: 'goal-1' },
    { ...entity('project-2', 'Launch essentials', 1), goal_temp_id: 'goal-1' },
    { ...entity('project-3', 'First customers', 2), goal_temp_id: 'goal-1' },
  ];

  const milestones: PlanMilestone[] = [
    { ...entity('milestone-1', 'Define your core offer', 0), project_temp_id: 'project-1', milestone_type: 'checkbox', due_date: dueInWeeks(2) },
    { ...entity('milestone-2', 'Set up sales channel', 0), project_temp_id: 'project-2', milestone_type: 'checkbox', due_date: dueInWeeks(3) },
    { ...entity('milestone-3', 'Get first 5 interested leads', 0), project_temp_id: 'project-3', milestone_type: 'count', target_value: 5, unit: 'leads', due_date: dueInWeeks(6) },
  ];

  const tasks: PlanTask[] = [
    { ...entity('task-1', 'Write a one-sentence value proposition', 0), goal_temp_id: 'goal-1', project_temp_id: 'project-1', milestone_temp_id: 'milestone-1', estimated_minutes: 30, scheduled_for: dateOnly(1) },
    { ...entity('task-2', 'List 10 potential customers', 1), goal_temp_id: 'goal-1', project_temp_id: 'project-3', estimated_minutes: 40, scheduled_for: dateOnly(2) },
    { ...entity('task-3', 'Create a simple launch checklist', 2), goal_temp_id: 'goal-1', project_temp_id: 'project-2', milestone_temp_id: 'milestone-2', estimated_minutes: 35, scheduled_for: dateOnly(3) },
  ];

  const habits: PlanHabit[] = [
    { ...entity('habit-1', '15 minutes on business building', 0), goal_temp_id: 'goal-1', frequency: 'daily' },
  ];

  const routines: PlanRoutine[] = [
    { ...entity('routine-1', 'Daily business focus block', 0) },
  ];

  const routine_steps: PlanRoutineStep[] = [
    { ...entity('step-1', 'Review yesterday\'s progress', 0), routine_temp_id: 'routine-1' },
    { ...entity('step-2', 'Pick one priority task', 1), routine_temp_id: 'routine-1' },
    { ...entity('step-3', 'Work for 25 focused minutes', 2), routine_temp_id: 'routine-1' },
  ];

  const first_week_calendar_events: PlanCalendarEvent[] = [
    { ...entity('event-1', 'Value proposition draft', 0), event_type: 'task', start_at: isoAt(1, 9, 0), end_at: isoAt(1, 9, 30), task_temp_id: 'task-1' },
    { ...entity('event-2', 'Daily business focus', 1), event_type: 'routine', start_at: isoAt(0, 8, 0), end_at: isoAt(0, 8, 30), routine_temp_id: 'routine-1' },
    { ...entity('event-3', 'Business building habit', 2), event_type: 'habit', start_at: isoAt(0, 8, 0), habit_temp_id: 'habit-1' },
  ];

  void answers;
  return { goal, projects, milestones, tasks, habits, routines, routine_steps, first_week_calendar_events };
}

function buildLearningPlan(dreamText: string, answers: Record<string, unknown>): AiPlanResponse {
  const goal = { ...entity('goal-1', summarizeDream(dreamText), 0, 'A steady learning path tailored to your dream.') };

  const projects: PlanProject[] = [
    { ...entity('project-1', 'Foundations', 0), goal_temp_id: 'goal-1' },
    { ...entity('project-2', 'Practice & application', 1), goal_temp_id: 'goal-1' },
  ];

  const milestones: PlanMilestone[] = [
    { ...entity('milestone-1', 'Complete intro module', 0), project_temp_id: 'project-1', milestone_type: 'checkbox', due_date: dueInWeeks(2) },
    { ...entity('milestone-2', 'Practice 10 sessions', 0), project_temp_id: 'project-2', milestone_type: 'count', target_value: 10, unit: 'sessions', due_date: dueInWeeks(4) },
  ];

  const tasks: PlanTask[] = [
    { ...entity('task-1', 'Choose your primary learning resource', 0), goal_temp_id: 'goal-1', project_temp_id: 'project-1', estimated_minutes: 30, scheduled_for: dateOnly(1) },
    { ...entity('task-2', 'Schedule three study blocks', 1), goal_temp_id: 'goal-1', project_temp_id: 'project-1', milestone_temp_id: 'milestone-1', estimated_minutes: 20, scheduled_for: dateOnly(2) },
    { ...entity('task-3', 'First practice session', 0), goal_temp_id: 'goal-1', project_temp_id: 'project-2', milestone_temp_id: 'milestone-2', estimated_minutes: 45, scheduled_for: dateOnly(3) },
  ];

  const habits: PlanHabit[] = [
    { ...entity('habit-1', 'Daily study (20 minutes)', 0), goal_temp_id: 'goal-1', frequency: 'daily' },
  ];

  const routines: PlanRoutine[] = [
    { ...entity('routine-1', 'Study session warm-up', 0) },
  ];

  const routine_steps: PlanRoutineStep[] = [
    { ...entity('step-1', 'Review notes from last session', 0), routine_temp_id: 'routine-1' },
    { ...entity('step-2', 'Set a single learning goal', 1), routine_temp_id: 'routine-1' },
    { ...entity('step-3', 'Begin focused study', 2), routine_temp_id: 'routine-1' },
  ];

  const first_week_calendar_events: PlanCalendarEvent[] = [
    { ...entity('event-1', 'Choose learning resource', 0), event_type: 'task', start_at: isoAt(1, 19, 0), end_at: isoAt(1, 19, 30), task_temp_id: 'task-1' },
    { ...entity('event-2', 'Daily study habit', 1), event_type: 'habit', start_at: isoAt(0, 19, 0), habit_temp_id: 'habit-1' },
    { ...entity('event-3', 'First practice session', 2), event_type: 'task', start_at: isoAt(3, 19, 0), end_at: isoAt(3, 19, 45), task_temp_id: 'task-3' },
  ];

  void answers;
  return { goal, projects, milestones, tasks, habits, routines, routine_steps, first_week_calendar_events };
}

function buildGeneralPlan(dreamText: string, answers: Record<string, unknown>): AiPlanResponse {
  const goal = { ...entity('goal-1', summarizeDream(dreamText), 0, 'Your personalized roadmap toward this dream.') };

  const projects: PlanProject[] = [
    { ...entity('project-1', 'Clarify the vision', 0), goal_temp_id: 'goal-1' },
    { ...entity('project-2', 'Take first steps', 1), goal_temp_id: 'goal-1' },
  ];

  const milestones: PlanMilestone[] = [
    { ...entity('milestone-1', 'Define what success looks like', 0), project_temp_id: 'project-1', milestone_type: 'checkbox', due_date: dueInWeeks(1) },
    { ...entity('milestone-2', 'Complete three starter actions', 0), project_temp_id: 'project-2', milestone_type: 'count', target_value: 3, unit: 'actions', due_date: dueInWeeks(3) },
  ];

  const tasks: PlanTask[] = [
    { ...entity('task-1', 'Write down your definition of done', 0), goal_temp_id: 'goal-1', project_temp_id: 'project-1', milestone_temp_id: 'milestone-1', estimated_minutes: 20, scheduled_for: dateOnly(1) },
    { ...entity('task-2', 'Identify the smallest next step', 1), goal_temp_id: 'goal-1', project_temp_id: 'project-2', estimated_minutes: 15, scheduled_for: dateOnly(2) },
    { ...entity('task-3', 'Block time for your first action', 2), goal_temp_id: 'goal-1', project_temp_id: 'project-2', milestone_temp_id: 'milestone-2', estimated_minutes: 10, scheduled_for: dateOnly(3) },
  ];

  const habits: PlanHabit[] = [
    { ...entity('habit-1', '5-minute daily check-in on your dream', 0), goal_temp_id: 'goal-1', frequency: 'daily' },
  ];

  const routines: PlanRoutine[] = [
    { ...entity('routine-1', 'Evening reflection', 0) },
  ];

  const routine_steps: PlanRoutineStep[] = [
    { ...entity('step-1', 'Note one win from today', 0), routine_temp_id: 'routine-1' },
    { ...entity('step-2', 'Pick tomorrow\'s priority', 1), routine_temp_id: 'routine-1' },
  ];

  const first_week_calendar_events: PlanCalendarEvent[] = [
    { ...entity('event-1', 'Define success', 0), event_type: 'task', start_at: isoAt(1, 20, 0), end_at: isoAt(1, 20, 20), task_temp_id: 'task-1' },
    { ...entity('event-2', 'Daily check-in', 1), event_type: 'habit', start_at: isoAt(0, 20, 0), habit_temp_id: 'habit-1' },
    { ...entity('event-3', 'Evening reflection', 2), event_type: 'routine', start_at: isoAt(0, 21, 0), end_at: isoAt(0, 21, 10), routine_temp_id: 'routine-1' },
  ];

  void answers;
  return { goal, projects, milestones, tasks, habits, routines, routine_steps, first_week_calendar_events };
}

function generatePlan(
  domain: DreamDomain,
  dreamText: string,
  answers: Record<string, unknown>,
): AiPlanResponse {
  switch (domain) {
    case 'health':
      return buildHealthPlan(dreamText, answers);
    case 'business':
    case 'finance':
    case 'career':
      return buildBusinessPlan(dreamText, answers);
    case 'learning':
    case 'writing':
      return buildLearningPlan(dreamText, answers);
    default:
      return buildGeneralPlan(dreamText, answers);
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = (await req.json()) as RequestBody;
    if (!body.draft_id || !body.dream_text?.trim()) {
      return new Response(JSON.stringify({ error: 'draft_id and dream_text are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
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
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: draft, error: draftError } = await supabase
      .from('plan_drafts')
      .select('id, user_id, dream_text, dream_category, raw_discovery_answers')
      .eq('id', body.draft_id)
      .eq('user_id', user.id)
      .is('deleted_at', null)
      .maybeSingle();

    if (draftError || !draft) {
      return new Response(JSON.stringify({ error: 'Draft not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const dreamText = body.dream_text.trim() || draft.dream_text;
    const domain = classifyDomain(dreamText, body.dream_category ?? draft.dream_category);
    const discoveryRaw = body.raw_discovery_answers ?? draft.raw_discovery_answers;
    const answers = getDiscoveryAnswers(
      discoveryRaw && typeof discoveryRaw === 'object' && !Array.isArray(discoveryRaw)
        ? (discoveryRaw as Record<string, unknown>)
        : null,
    );

    const plan = generatePlan(domain, dreamText, answers);

    return new Response(JSON.stringify(plan), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
