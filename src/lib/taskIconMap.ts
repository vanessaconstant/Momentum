import {
  Bed,
  BookOpen,
  Briefcase,
  BrushCleaning,
  ChefHat,
  CircleCheck,
  Dumbbell,
  FolderKanban,
  Gift,
  HeartPulse,
  House,
  Mail,
  MapPin,
  Moon,
  Pencil,
  Phone,
  Plane,
  Receipt,
  Shirt,
  ShoppingCart,
  Sun,
  Target,
  Users,
  UsersRound,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react-native';

export const TASK_CATEGORIES = [
  'cleaning',
  'cooking',
  'eating',
  'laundry',
  'groceries',
  'errand',
  'email',
  'phone',
  'meeting',
  'work',
  'project',
  'reading',
  'writing',
  'workout',
  'health',
  'finance',
  'home',
  'travel',
  'gift',
  'family',
  'morningRoutine',
  'nightRoutine',
  'sleep',
  'focus',
  'general',
] as const;

export type TaskCategory = (typeof TASK_CATEGORIES)[number];

export const TASK_ICON_KEYS = [
  'BrushCleaning',
  'ChefHat',
  'UtensilsCrossed',
  'Shirt',
  'ShoppingCart',
  'MapPin',
  'Mail',
  'Phone',
  'Users',
  'Briefcase',
  'FolderKanban',
  'BookOpen',
  'Pencil',
  'Dumbbell',
  'HeartPulse',
  'Receipt',
  'House',
  'Plane',
  'Gift',
  'UsersRound',
  'Sun',
  'Moon',
  'Bed',
  'Target',
  'CircleCheck',
] as const;

export type TaskIconKey = (typeof TASK_ICON_KEYS)[number];

export interface TaskIconResult {
  category: TaskCategory;
  iconKey: TaskIconKey;
  iconColor: string;
  backgroundColor: string;
  label: string;
}

export interface TaskIconInput {
  title: string;
  category?: string | null;
  iconKey?: string | null;
  iconColor?: string | null;
  projectTitle?: string | null;
}

export const TASK_LUCIDE_ICONS: Record<TaskIconKey, LucideIcon> = {
  BrushCleaning,
  ChefHat,
  UtensilsCrossed,
  Shirt,
  ShoppingCart,
  MapPin,
  Mail,
  Phone,
  Users,
  Briefcase,
  FolderKanban,
  BookOpen,
  Pencil,
  Dumbbell,
  HeartPulse,
  Receipt,
  House,
  Plane,
  Gift,
  UsersRound,
  Sun,
  Moon,
  Bed,
  Target,
  CircleCheck,
};

export const TASK_ICON_MAP: Record<TaskCategory, TaskIconResult> = {
  cleaning: {
    category: 'cleaning',
    iconKey: 'BrushCleaning',
    iconColor: '#93C5FD',
    backgroundColor: '#142033',
    label: 'Cleaning',
  },
  cooking: {
    category: 'cooking',
    iconKey: 'ChefHat',
    iconColor: '#FDBA74',
    backgroundColor: '#2A1F14',
    label: 'Cooking',
  },
  eating: {
    category: 'eating',
    iconKey: 'UtensilsCrossed',
    iconColor: '#FDBA74',
    backgroundColor: '#2A1F14',
    label: 'Eating',
  },
  laundry: {
    category: 'laundry',
    iconKey: 'Shirt',
    iconColor: '#C4B5FD',
    backgroundColor: '#2E2540',
    label: 'Laundry',
  },
  groceries: {
    category: 'groceries',
    iconKey: 'ShoppingCart',
    iconColor: '#86EFAC',
    backgroundColor: '#14291F',
    label: 'Groceries',
  },
  errand: {
    category: 'errand',
    iconKey: 'MapPin',
    iconColor: '#FDE047',
    backgroundColor: '#2A2814',
    label: 'Errand',
  },
  email: {
    category: 'email',
    iconKey: 'Mail',
    iconColor: '#93C5FD',
    backgroundColor: '#142033',
    label: 'Email',
  },
  phone: {
    category: 'phone',
    iconKey: 'Phone',
    iconColor: '#86EFAC',
    backgroundColor: '#14291F',
    label: 'Phone',
  },
  meeting: {
    category: 'meeting',
    iconKey: 'Users',
    iconColor: '#C4B5FD',
    backgroundColor: '#2E2540',
    label: 'Meeting',
  },
  work: {
    category: 'work',
    iconKey: 'Briefcase',
    iconColor: '#C4B5FD',
    backgroundColor: '#2E2540',
    label: 'Work',
  },
  project: {
    category: 'project',
    iconKey: 'FolderKanban',
    iconColor: '#A78BFA',
    backgroundColor: '#2E2540',
    label: 'Project',
  },
  reading: {
    category: 'reading',
    iconKey: 'BookOpen',
    iconColor: '#FDE047',
    backgroundColor: '#2A2814',
    label: 'Reading',
  },
  writing: {
    category: 'writing',
    iconKey: 'Pencil',
    iconColor: '#FDA4AF',
    backgroundColor: '#2A1418',
    label: 'Writing',
  },
  workout: {
    category: 'workout',
    iconKey: 'Dumbbell',
    iconColor: '#86EFAC',
    backgroundColor: '#14291F',
    label: 'Workout',
  },
  health: {
    category: 'health',
    iconKey: 'HeartPulse',
    iconColor: '#FDA4AF',
    backgroundColor: '#2A1418',
    label: 'Health',
  },
  finance: {
    category: 'finance',
    iconKey: 'Receipt',
    iconColor: '#FDBA74',
    backgroundColor: '#2A1F14',
    label: 'Finance',
  },
  home: {
    category: 'home',
    iconKey: 'House',
    iconColor: '#93C5FD',
    backgroundColor: '#142033',
    label: 'Home',
  },
  travel: {
    category: 'travel',
    iconKey: 'Plane',
    iconColor: '#93C5FD',
    backgroundColor: '#142033',
    label: 'Travel',
  },
  gift: {
    category: 'gift',
    iconKey: 'Gift',
    iconColor: '#FDA4AF',
    backgroundColor: '#2A1418',
    label: 'Gift',
  },
  family: {
    category: 'family',
    iconKey: 'UsersRound',
    iconColor: '#FDE047',
    backgroundColor: '#2A2814',
    label: 'Family',
  },
  morningRoutine: {
    category: 'morningRoutine',
    iconKey: 'Sun',
    iconColor: '#FBBF24',
    backgroundColor: '#2A2214',
    label: 'Morning routine',
  },
  nightRoutine: {
    category: 'nightRoutine',
    iconKey: 'Moon',
    iconColor: '#C4B5FD',
    backgroundColor: '#2E2540',
    label: 'Night routine',
  },
  sleep: {
    category: 'sleep',
    iconKey: 'Bed',
    iconColor: '#C4B5FD',
    backgroundColor: '#2E2540',
    label: 'Sleep',
  },
  focus: {
    category: 'focus',
    iconKey: 'Target',
    iconColor: '#A78BFA',
    backgroundColor: '#2E2540',
    label: 'Focus',
  },
  general: {
    category: 'general',
    iconKey: 'CircleCheck',
    iconColor: '#94A3B8',
    backgroundColor: '#1C2230',
    label: 'General',
  },
};

const ACTION_CATEGORIES = ['email', 'phone', 'meeting'] as const satisfies readonly Exclude<TaskCategory, 'general'>[];

const CATEGORY_KEYWORDS: Record<Exclude<TaskCategory, 'general'>, string[]> = {
  cleaning: ['clean', 'dust', 'mop', 'vacuum', 'organize', 'declutter', 'bathroom', 'sweep'],
  cooking: ['dishes', 'kitchen', 'cook', 'meal', 'fridge', 'bake', 'recipe', 'prep'],
  eating: ['dinner', 'lunch', 'breakfast', 'brunch', 'eating', 'eat', 'restaurant', 'takeout', 'take out', 'going out to eat', 'dine', 'food'],
  laundry: ['laundry', 'clothes', 'fold', 'washer', 'dryer'],
  groceries: ['grocery', 'groceries', 'supermarket', 'food shopping'],
  errand: ['errand', 'pickup', 'drop off', 'drop-off'],
  email: ['email', 'message', 'inbox', 'reply', 'send'],
  phone: ['call', 'phone', 'voicemail'],
  meeting: ['meeting', 'sync', 'appointment', 'interview'],
  work: ['work', 'office', 'report', 'deadline'],
  project: ['build', 'design', 'launch', 'implement', 'review', 'onboarding', 'flow'],
  reading: ['read', 'book', 'pages'],
  writing: ['write', 'draft', 'journal', 'blog'],
  workout: ['workout', 'gym', 'walk', 'run', 'pilates', 'exercise', 'steps'],
  health: ['health', 'doctor', 'medical', 'medicine', 'dentist'],
  finance: ['bill', 'invoice', 'bank', 'mortgage', 'refinance', 'budget', 'payment', 'pay'],
  home: ['repair', 'maintenance', 'house', 'home', 'contractor'],
  travel: ['flight', 'hotel', 'trip', 'airport'],
  gift: ['gift', 'birthday', 'present'],
  family: ['family', 'kids', 'parent'],
  morningRoutine: ['morning routine', 'wake up'],
  nightRoutine: ['night routine', 'wind down'],
  sleep: ['sleep', 'bedtime'],
  focus: ['focus', 'deep work', 'pomodoro'],
};

export function isTaskCategory(value: string | null | undefined): value is TaskCategory {
  return Boolean(value && TASK_CATEGORIES.includes(value as TaskCategory));
}

function isTaskIconKey(value: string | null | undefined): value is TaskIconKey {
  return Boolean(value && TASK_ICON_KEYS.includes(value as TaskIconKey));
}

function normalizeIconKey(value: string | null | undefined): TaskIconKey | null {
  if (value === 'Brush') return 'BrushCleaning';
  return isTaskIconKey(value) ? value : null;
}

function matchesAnyKeyword(text: string, keywords: string[]): boolean {
  const haystack = text.toLowerCase();
  return keywords.some((keyword) => haystack.includes(keyword));
}

function inferBestCategoryFromText(text: string): TaskCategory | null {
  const haystack = text.toLowerCase();
  let best: { category: TaskCategory; score: number } | null = null;

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS) as [
    Exclude<TaskCategory, 'general'>,
    string[],
  ][]) {
    for (const keyword of keywords) {
      if (!haystack.includes(keyword)) continue;
      const score = keyword.length;
      if (!best || score > best.score) {
        best = { category, score };
      }
    }
  }

  return best?.category ?? null;
}

export function inferTaskCategory(input: Pick<TaskIconInput, 'title' | 'projectTitle'>): TaskCategory {
  const title = input.title.trim();
  if (!title) return 'general';

  for (const category of ACTION_CATEGORIES) {
    if (matchesAnyKeyword(title, CATEGORY_KEYWORDS[category])) {
      return category;
    }
  }

  const fromTitle = inferBestCategoryFromText(title);
  if (fromTitle) return fromTitle;

  if (input.projectTitle?.trim()) {
    const fromProject = inferBestCategoryFromText(input.projectTitle);
    if (fromProject) return fromProject;
  }

  return 'general';
}

export function resolveTaskCategory(input: TaskIconInput): TaskCategory {
  if (isTaskCategory(input.category)) return input.category;
  return inferTaskCategory(input);
}

export function getTaskIcon(input: TaskIconInput): TaskIconResult {
  const category = resolveTaskCategory(input);
  const mapped = TASK_ICON_MAP[category];

  if (normalizeIconKey(input.iconKey)) {
    const iconKey = normalizeIconKey(input.iconKey)!;
    return {
      ...mapped,
      category,
      iconKey,
      iconColor: input.iconColor ?? mapped.iconColor,
    };
  }

  return mapped;
}

export function resolveTaskIconFields(
  input: TaskIconInput,
): Pick<TaskIconResult, 'category' | 'iconKey' | 'iconColor'> {
  const icon = getTaskIcon(input);
  return {
    category: icon.category,
    iconKey: icon.iconKey,
    iconColor: icon.iconColor,
  };
}

export function buildTaskIconInput(
  task: {
    title: string;
    category?: string | null;
    icon_key?: string | null;
    icon_color?: string | null;
  },
  projectTitle?: string | null,
): TaskIconInput {
  return {
    title: task.title,
    category: task.category,
    iconKey: task.icon_key,
    iconColor: task.icon_color,
    projectTitle,
  };
}
