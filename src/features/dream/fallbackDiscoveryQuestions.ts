import type { DiscoveryQuestion, DreamDomain } from '@/types/discovery';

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

const HEALTH_FALLBACK: DiscoveryQuestion[] = [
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
  q({
    id: 'target_date',
    label: 'Do you have a target date?',
    help_text: 'Optional — helps pace milestones realistically.',
    answer_type: 'date',
    required: false,
    skippable: true,
  }),
  q({
    id: 'realistic_this_week',
    label: 'What feels realistic this week?',
    help_text: 'A small win you could actually do in the next 7 days.',
    answer_type: 'text',
    required: true,
    skippable: false,
  }),
  q({
    id: 'avoid_suggestions',
    label: 'What should Momentum avoid suggesting?',
    help_text: 'Diets, exercises, or approaches that do not work for you.',
    answer_type: 'text',
    required: false,
    skippable: true,
  }),
];

const BUSINESS_FALLBACK: DiscoveryQuestion[] = [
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

const LEARNING_FALLBACK: DiscoveryQuestion[] = [
  q({
    id: 'skill_target',
    label: 'What do you want to learn?',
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
    label: 'How much time can you study each week?',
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

const FINANCE_FALLBACK: DiscoveryQuestion[] = [
  q({
    id: 'financial_goal',
    label: 'What is your main financial goal?',
    answer_type: 'text',
    required: true,
    skippable: false,
  }),
  q({
    id: 'starting_amount',
    label: 'What is your starting point? (amount or situation)',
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

const CAREER_FALLBACK: DiscoveryQuestion[] = [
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

const WRITING_FALLBACK: DiscoveryQuestion[] = [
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

const GENERAL_FALLBACK: DiscoveryQuestion[] = [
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

const FALLBACK_BY_DOMAIN: Record<DreamDomain, DiscoveryQuestion[]> = {
  health: HEALTH_FALLBACK,
  business: BUSINESS_FALLBACK,
  learning: LEARNING_FALLBACK,
  finance: FINANCE_FALLBACK,
  career: CAREER_FALLBACK,
  writing: WRITING_FALLBACK,
  general: GENERAL_FALLBACK,
};

export function getFallbackDiscoveryQuestions(domain: DreamDomain): DiscoveryQuestion[] {
  return FALLBACK_BY_DOMAIN[domain] ?? GENERAL_FALLBACK;
}
