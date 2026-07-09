export type TaskCategory = 'focus' | 'content' | 'admin' | 'habit' | 'learning' | 'event';
export type MomentumLevel = 'strong' | 'building' | 'needs-attention';

export interface MockGoal {
  id: string;
  title: string;
  progress: number;
  icon: string;
  iconColor: string;
  projectId?: string;
  weeklyChange?: number;
  momentum: MomentumLevel;
}

export interface MockMilestone {
  id: string;
  title: string;
  current: number;
  target: number;
  unit: string;
  goalId: string;
  goalTitle?: string;
  suggestedNextStep?: string;
}

export interface MockTodaysFocus {
  greeting: string;
  name: string;
  prompt: string;
  focusTask: string;
  supportsGoal: string;
  movesToward: string;
  remaining: string;
}

export interface MockTimelineItem {
  id: string;
  time: string;
  title: string;
  subtitle?: string;
  supports?: string;
  category: TaskCategory;
  completed?: boolean;
  isRoutine?: boolean;
  habitCount?: number;
  isEvent?: boolean;
}

export interface MockAttentionItem {
  id: string;
  title: string;
  originalDate: string;
  project?: string;
  goal?: string;
  category: TaskCategory;
}

export interface MockRoutine {
  id: string;
  title: string;
  habitCount: number;
  completed: boolean;
  type: 'morning' | 'night';
}

export const mockUser = {
  name: 'Vanessa',
  greeting: 'Good morning',
};

export const mockTodaysFocus: MockTodaysFocus = {
  greeting: 'Good morning',
  name: 'Vanessa',
  prompt: 'If you only do one thing today…',
  focusTask: 'Publish 2 actor profiles',
  supportsGoal: 'Build Starvia',
  movesToward: 'Reach 1,000 pages',
  remaining: '158 pages remaining',
};

export const mockGoals: MockGoal[] = [
  { id: 'starvia', title: 'Build Starvia', progress: 43, icon: 'star', iconColor: '#7C3AED', projectId: 'starvia', weeklyChange: 2, momentum: 'strong' },
  { id: 'health', title: 'Health & Fitness', progress: 28, icon: 'heart', iconColor: '#EF4444', weeklyChange: 1, momentum: 'building' },
  { id: 'korean', title: 'Learn Korean', progress: 15, icon: 'book', iconColor: '#3B82F6', momentum: 'needs-attention' },
  { id: 'garden', title: 'Start a Garden', progress: 8, icon: 'leaf', iconColor: '#22C55E', weeklyChange: 1, momentum: 'building' },
];

export const mockNextMilestone: MockMilestone = {
  id: 'ms-1',
  title: 'Reach 1,000 Pages on Starvia',
  current: 842,
  target: 1000,
  unit: 'pages',
  goalId: 'starvia',
  goalTitle: 'Build Starvia',
  suggestedNextStep: 'Write 2 actor profiles',
};

export const mockTimeline: MockTimelineItem[] = [
  { id: 't1', time: '8:00 AM', title: 'Morning Routine', habitCount: 6, completed: true, isRoutine: true, category: 'habit' },
  { id: 't2', time: '9:00 AM', title: 'Write 2 actor profiles', subtitle: 'Starvia • Content', supports: 'Reach 1,000 pages', category: 'content' },
  { id: 't3', time: '10:30 AM', title: 'Starvia SEO optimization', subtitle: 'Starvia • Focus', supports: '10K monthly visitors', category: 'focus' },
  { id: 't4', time: '12:00 PM', title: 'Lunch', isEvent: true, category: 'event' },
  { id: 't5', time: '2:00 PM', title: 'Review emails', subtitle: 'Admin', category: 'admin' },
  { id: 't6', time: '4:00 PM', title: 'Korean Study', subtitle: 'Learn Korean', supports: 'Complete Unit 3', category: 'learning' },
  { id: 't7', time: '6:00 PM', title: 'Pilates Class', isEvent: true, category: 'event' },
];

export const mockNeedsAttention: MockAttentionItem[] = [
  { id: 'a1', title: 'Call insurance', originalDate: 'May 26', goal: 'Health & Fitness', category: 'admin' },
  { id: 'a2', title: 'Finish keyword research', originalDate: 'May 27', project: 'Starvia', category: 'focus' },
  { id: 'a3', title: 'Upload store designs', originalDate: 'May 25', project: 'Starvia', category: 'content' },
];

/** @deprecated Use mockNeedsAttention */
export const mockOverdue = mockNeedsAttention;

export const mockRoutines: MockRoutine[] = [
  { id: 'morning', title: 'Morning Routine', habitCount: 6, completed: true, type: 'morning' },
  { id: 'night', title: 'Night Routine', habitCount: 5, completed: false, type: 'night' },
];

export function getMomentumLabel(momentum: MomentumLevel): string {
  const labels: Record<MomentumLevel, string> = {
    strong: 'Strong',
    building: 'Building',
    'needs-attention': 'Needs attention',
  };
  return labels[momentum];
}
