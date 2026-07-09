import type { TaskCategory } from './today';

export type ProjectTab = 'tasks' | 'milestones' | 'timeline' | 'notes' | 'files' | 'coach';

export interface MockProjectTask {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  category: TaskCategory;
  completed?: boolean;
  group: 'today' | 'upcoming' | 'later';
}

export interface MockProjectMilestone {
  id: string;
  title: string;
  date: string;
  completed: boolean;
  progress?: number;
  current?: number;
  target?: number;
  unit?: string;
}

export interface MockProjectNote {
  id: string;
  title: string;
  preview: string;
  date: string;
  pinned?: boolean;
}

export interface MockProjectFile {
  id: string;
  name: string;
  type: string;
  size: string;
  isFolder?: boolean;
}

export interface MockCoachMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

export const mockProject = {
  id: 'starvia',
  title: 'Build Starvia',
  description: 'Create the #1 K-Drama & K-Pop resource',
  progress: 43,
  milestonesCompleted: 3,
  milestonesTotal: 7,
  status: 'on-track' as const,
  icon: 'star',
};

export const mockProjectTasks: MockProjectTask[] = [
  { id: 'pt1', title: 'Write 2 actor profiles', subtitle: 'Starvia • Content', duration: '90 min', category: 'content', group: 'today' },
  { id: 'pt2', title: 'SEO keyword research', subtitle: 'Starvia • Focus', duration: '60 min', category: 'focus', group: 'today' },
  { id: 'pt3', title: 'Update content calendar', subtitle: 'Starvia • Admin', duration: '30 min', category: 'admin', completed: true, group: 'upcoming' },
  { id: 'pt4', title: 'Design homepage mockup', subtitle: 'Starvia • Content', duration: '2 hr', category: 'content', group: 'upcoming' },
  { id: 'pt5', title: 'Set up analytics', subtitle: 'Starvia • Admin', duration: '45 min', category: 'admin', group: 'later' },
  { id: 'pt6', title: 'Write drama review template', subtitle: 'Starvia • Content', duration: '1 hr', category: 'content', group: 'later' },
];

export const mockProjectMilestones: MockProjectMilestone[] = [
  { id: 'pm1', title: 'Launch MVP site', date: 'Mar 15', completed: true },
  { id: 'pm2', title: 'Reach 500 pages', date: 'Apr 20', completed: true },
  { id: 'pm3', title: 'Reach 1,000 pages', date: 'Jun 1', completed: false, progress: 84, current: 842, target: 1000, unit: 'pages' },
  { id: 'pm4', title: '10K monthly visitors', date: 'Jul 15', completed: false },
  { id: 'pm5', title: 'Launch mobile app', date: 'Sep 1', completed: false },
];

export const mockProjectNotesSummary =
  'Your Starvia notes are mostly focused on actor profiles, SEO, evergreen content, and Pinterest growth.';

export const mockCoachHelpOptions = [
  'Break this project down',
  "Build this week's plan",
  'Reprioritize tasks',
  'Add missing milestones',
  "I'm overwhelmed",
];

export const mockProjectNotes: MockProjectNote[] = [
  { id: 'pn1', title: 'Content strategy Q2', preview: 'Focus on actor profiles and drama reviews...', date: 'May 20', pinned: true },
  { id: 'pn2', title: 'SEO keywords list', preview: 'k-drama rankings, best k-pop groups...', date: 'May 18', pinned: true },
  { id: 'pn3', title: 'Meeting notes - design', preview: 'Discussed homepage layout and color scheme...', date: 'May 15' },
];

export const mockProjectFiles: MockProjectFile[] = [
  { id: 'pf1', name: 'Brand Assets', type: 'folder', size: '12 items', isFolder: true },
  { id: 'pf2', name: 'Content Calendar.xlsx', type: 'xlsx', size: '245 KB' },
  { id: 'pf3', name: 'Logo.png', type: 'png', size: '128 KB' },
  { id: 'pf4', name: 'SEO Report.pdf', type: 'pdf', size: '1.2 MB' },
];

export const mockCoachMessages: MockCoachMessage[] = [
  { id: 'cm1', role: 'assistant', text: "Hi Vanessa! How can I help you with Starvia today?" },
];

export const mockCoachSuggestions = [
  'Suggest next tasks',
  'Break down a milestone',
  'Review my progress',
  'Plan this week',
];

export const projectTabs: { id: ProjectTab; label: string }[] = [
  { id: 'tasks', label: 'Tasks' },
  { id: 'milestones', label: 'Milestones' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'notes', label: 'Notes' },
  { id: 'files', label: 'Files' },
  { id: 'coach', label: 'AI Coach' },
];
