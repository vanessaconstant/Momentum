import type { MomentumLevel } from './today';

export interface MockGoalDetail {
  id: string;
  title: string;
  description: string;
  progress: number;
  milestonesCompleted: number;
  milestonesTotal: number;
  icon: string;
  iconColor: string;
  momentum: MomentumLevel;
  weeklyChange?: number;
  nextMilestone: string;
  projectId?: string;
}

export const mockGoalDetails: MockGoalDetail[] = [
  {
    id: 'starvia',
    title: 'Build Starvia',
    description: 'Create the #1 K-Drama & K-Pop resource',
    progress: 43,
    milestonesCompleted: 3,
    milestonesTotal: 7,
    icon: 'star',
    iconColor: '#7C3AED',
    momentum: 'strong',
    weeklyChange: 2,
    nextMilestone: 'Reach 1,000 Pages',
    projectId: 'starvia',
  },
  {
    id: 'health',
    title: 'Health & Fitness',
    description: 'Lose 40 pounds and build sustainable habits',
    progress: 28,
    milestonesCompleted: 2,
    milestonesTotal: 8,
    icon: 'heart',
    iconColor: '#EF4444',
    momentum: 'building',
    weeklyChange: 1,
    nextMilestone: 'Lose 5 pounds',
  },
  {
    id: 'korean',
    title: 'Learn Korean',
    description: 'Reach conversational fluency',
    progress: 15,
    milestonesCompleted: 1,
    milestonesTotal: 6,
    icon: 'book',
    iconColor: '#3B82F6',
    momentum: 'needs-attention',
    nextMilestone: 'Complete Unit 3',
  },
  {
    id: 'garden',
    title: 'Start a Garden',
    description: 'Grow herbs and vegetables at home',
    progress: 8,
    milestonesCompleted: 0,
    milestonesTotal: 4,
    icon: 'leaf',
    iconColor: '#22C55E',
    momentum: 'building',
    weeklyChange: 1,
    nextMilestone: 'Set up raised beds',
  },
];
