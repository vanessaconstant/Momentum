export const DREAM_BUILDER_TOTAL_STEPS = 8;

export const DREAM_CAPTURE_STEP = 1;

export const DREAM_DISCOVERY_STEP = 2;

export const DREAM_CURRENT_STEP_DISCOVERY_STARTED = 'discovery_started';

export const DREAM_CURRENT_STEP_DISCOVERY_IN_PROGRESS = 'discovery_in_progress';

export const DREAM_CURRENT_STEP_DISCOVERY_COMPLETED = 'discovery_completed';

export const DREAM_CURRENT_STEP_PLAN_BUILDING = 'plan_building';

export const DREAM_CURRENT_STEP_REVIEW_READY = 'review_ready';

export const BUILD_PLAN_STEPS = [
  'Analyzing your dream',
  'Understanding your answers',
  'Creating your roadmap',
  'Designing milestones',
  'Building habits and routines',
  'Scheduling your first steps',
] as const;

export const DREAM_EXAMPLE_CHIPS = [
  'Lose 40 pounds',
  'Start an online business',
  'Learn Korean',
  'Pay off debt',
  'Write a book',
] as const;
