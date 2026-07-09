export interface MockPlanItem {
  id: string;
  label: string;
  count?: number;
  icon: string;
}

export interface MockBuildStep {
  id: string;
  label: string;
  status: 'done' | 'active' | 'pending';
}

export const mockDreamExample = 'Lose 40 pounds';

export const mockPlanSummary: MockPlanItem[] = [
  { id: 's1', label: 'Goal', count: 1, icon: 'flag' },
  { id: 's2', label: 'Projects', count: 3, icon: 'folder' },
  { id: 's3', label: 'Milestones', count: 5, icon: 'trophy' },
  { id: 's4', label: 'Tasks', count: 18, icon: 'checkbox' },
  { id: 's5', label: 'Habits', count: 3, icon: 'leaf' },
  { id: 's6', label: 'Calendar Events', count: 12, icon: 'calendar' },
];

export const mockDraftGoal = 'Lose 40 pounds';

export const mockDraftProjects = [
  { id: 'dp1', title: 'Nutrition', icon: 'nutrition', color: '#22C55E' },
  { id: 'dp2', title: 'Fitness', icon: 'fitness', color: '#EF4444' },
  { id: 'dp3', title: 'Lifestyle', icon: 'heart', color: '#8B5CF6' },
];

export const mockDraftMilestones = [
  { id: 'dm1', title: 'Lose 5 pounds', date: 'Week 4' },
  { id: 'dm2', title: 'Lose 15 pounds', date: 'Week 12' },
  { id: 'dm3', title: 'Lose 30 pounds', date: 'Week 24' },
];

export const mockBuildSteps: MockBuildStep[] = [
  { id: 'bs1', label: 'Analyzing your dream', status: 'done' },
  { id: 'bs2', label: 'Breaking it into goals', status: 'done' },
  { id: 'bs3', label: 'Creating projects', status: 'done' },
  { id: 'bs4', label: 'Designing milestones', status: 'active' },
  { id: 'bs5', label: 'Planning habits & tasks', status: 'pending' },
  { id: 'bs6', label: 'Scheduling your roadmap', status: 'pending' },
];

export const mockFirstStep = {
  title: 'Plan your meals for the day',
  project: 'Nutrition',
  duration: '15 min',
};

export const mockCongratsNextSteps = [
  'Your milestones are on your Goals screen',
  'Today\'s tasks appear on your Today timeline',
  'Habits are scheduled in your routines',
];
