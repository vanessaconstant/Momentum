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

type AnswerType = 'text' | 'number' | 'date' | 'choice' | 'multi_choice';

interface DiscoveryQuestion {
  id: string;
  label: string;
  help_text: string | null;
  answer_type: AnswerType;
  required: boolean;
  skippable: boolean;
  options: { value: string; label: string }[] | null;
}

interface RequestBody {
  draft_id: string;
  dream_text: string;
  dream_category?: string | null;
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

function q(
  partial: Omit<DiscoveryQuestion, 'help_text' | 'options'> &
    Partial<Pick<DiscoveryQuestion, 'help_text' | 'options'>>,
): DiscoveryQuestion {
  return {
    help_text: partial.help_text ?? null,
    options: partial.options ?? null,
    ...partial,
  };
}

function questionsForDomain(domain: DreamDomain, dreamText: string): DiscoveryQuestion[] {
  const text = dreamText.toLowerCase();

  if (domain === 'health') {
    const questions: DiscoveryQuestion[] = [
      q({
        id: 'starting_point',
        label: 'What is your starting point?',
        help_text: 'Where you are today — weight, fitness level, or current habit.',
        answer_type: 'text',
        required: true,
        skippable: false,
      }),
      q({
        id: 'target_outcome',
        label: 'What is your target?',
        help_text: 'The outcome you want Momentum to help you reach.',
        answer_type: 'text',
        required: true,
        skippable: false,
      }),
    ];

    if (/\b(pound|weight|kg|lb)\b/.test(text)) {
      questions.push(
        q({
          id: 'current_weight',
          label: 'What is your current weight?',
          help_text: 'This helps Momentum create realistic milestones.',
          answer_type: 'number',
          required: false,
          skippable: true,
        }),
        q({
          id: 'target_weight',
          label: 'What is your target weight?',
          answer_type: 'number',
          required: false,
          skippable: true,
        }),
      );
    }

    questions.push(
      q({
        id: 'target_date',
        label: 'Do you have a target date?',
        answer_type: 'date',
        required: false,
        skippable: true,
      }),
      q({
        id: 'realistic_this_week',
        label: 'What feels realistic this week?',
        answer_type: 'text',
        required: true,
        skippable: false,
      }),
      q({
        id: 'avoid_suggestions',
        label: 'What should Momentum avoid suggesting?',
        answer_type: 'text',
        required: false,
        skippable: true,
      }),
    );

    return questions.slice(0, 7);
  }

  if (domain === 'business') {
    return [
      q({
        id: 'business_idea',
        label: 'What do you want to build or sell?',
        answer_type: 'text',
        required: true,
        skippable: false,
      }),
      q({
        id: 'target_customer',
        label: 'Who is your ideal customer?',
        answer_type: 'text',
        required: true,
        skippable: false,
      }),
      q({
        id: 'weekly_capacity',
        label: 'How many hours per week can you dedicate?',
        answer_type: 'number',
        required: true,
        skippable: false,
      }),
      q({
        id: 'launch_timeline',
        label: 'When would you like to launch?',
        answer_type: 'date',
        required: false,
        skippable: true,
      }),
      q({
        id: 'biggest_blocker',
        label: 'What feels like the biggest blocker right now?',
        answer_type: 'text',
        required: false,
        skippable: true,
      }),
    ];
  }

  if (domain === 'learning') {
    const languageMatch = text.match(/\b(korean|spanish|french|german|japanese|mandarin)\b/);
    return [
      q({
        id: 'skill_target',
        label: languageMatch
          ? `What level of ${languageMatch[1]} do you want to reach?`
          : 'What do you want to learn?',
        answer_type: 'text',
        required: true,
        skippable: false,
      }),
      q({
        id: 'current_level',
        label: 'What is your current level?',
        answer_type: 'choice',
        required: true,
        skippable: false,
        options: [
          { value: 'beginner', label: 'Beginner' },
          { value: 'intermediate', label: 'Intermediate' },
          { value: 'advanced', label: 'Advanced' },
        ],
      }),
      q({
        id: 'study_time',
        label: 'How many hours can you study each week?',
        answer_type: 'number',
        required: true,
        skippable: false,
      }),
      q({
        id: 'success_signal',
        label: 'What would success look like in 90 days?',
        answer_type: 'text',
        required: true,
        skippable: false,
      }),
    ];
  }

  if (domain === 'finance') {
    return [
      q({
        id: 'financial_goal',
        label: 'What is your main financial goal?',
        answer_type: 'text',
        required: true,
        skippable: false,
      }),
      q({
        id: 'starting_amount',
        label: 'What is your starting point?',
        answer_type: 'text',
        required: true,
        skippable: false,
      }),
      q({
        id: 'target_amount',
        label: 'What is your target amount or outcome?',
        answer_type: 'text',
        required: true,
        skippable: false,
      }),
      q({
        id: 'monthly_contribution',
        label: 'How much can you put toward this monthly?',
        answer_type: 'number',
        required: false,
        skippable: true,
      }),
      q({
        id: 'target_date',
        label: 'Do you have a target date?',
        answer_type: 'date',
        required: false,
        skippable: true,
      }),
    ];
  }

  if (domain === 'career') {
    return [
      q({
        id: 'career_goal',
        label: 'What career outcome do you want?',
        answer_type: 'text',
        required: true,
        skippable: false,
      }),
      q({
        id: 'current_role',
        label: 'Where are you in your career today?',
        answer_type: 'text',
        required: true,
        skippable: false,
      }),
      q({
        id: 'priority_focus',
        label: 'What should Momentum prioritize?',
        answer_type: 'multi_choice',
        required: true,
        skippable: false,
        options: [
          { value: 'skills', label: 'Skill building' },
          { value: 'network', label: 'Networking' },
          { value: 'portfolio', label: 'Portfolio / projects' },
          { value: 'interviews', label: 'Interview prep' },
        ],
      }),
      q({
        id: 'weekly_hours',
        label: 'How many hours per week can you invest?',
        answer_type: 'number',
        required: true,
        skippable: false,
      }),
    ];
  }

  if (domain === 'writing') {
    return [
      q({
        id: 'writing_project',
        label: 'What are you writing?',
        answer_type: 'text',
        required: true,
        skippable: false,
      }),
      q({
        id: 'target_length',
        label: 'What is your target length or output?',
        answer_type: 'text',
        required: true,
        skippable: false,
      }),
      q({
        id: 'writing_schedule',
        label: 'How many writing sessions per week feel realistic?',
        answer_type: 'number',
        required: true,
        skippable: false,
      }),
      q({
        id: 'deadline',
        label: 'Do you have a deadline?',
        answer_type: 'date',
        required: false,
        skippable: true,
      }),
    ];
  }

  return [
    q({
      id: 'why_important',
      label: 'Why is this dream important to you?',
      answer_type: 'text',
      required: true,
      skippable: false,
    }),
    q({
      id: 'success_looks_like',
      label: 'What does success look like?',
      answer_type: 'text',
      required: true,
      skippable: false,
    }),
    q({
      id: 'starting_point',
      label: 'Where are you starting from today?',
      answer_type: 'text',
      required: true,
      skippable: false,
    }),
    q({
      id: 'weekly_commitment',
      label: 'What feels realistic to commit this week?',
      answer_type: 'text',
      required: true,
      skippable: false,
    }),
    q({
      id: 'constraints',
      label: 'Anything Momentum should avoid suggesting?',
      answer_type: 'text',
      required: false,
      skippable: true,
    }),
  ];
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
      .select('id, user_id, dream_text, dream_category')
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
    const questions = questionsForDomain(domain, dreamText);

    if (questions.length < 3) {
      return new Response(JSON.stringify({ error: 'Insufficient questions generated' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ domain, questions }), {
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
