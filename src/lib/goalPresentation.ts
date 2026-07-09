const GOAL_PRESENTATIONS = [
  { icon: 'home', iconColor: '#A78BFA' },
  { icon: 'rocket', iconColor: '#A78BFA' },
  { icon: 'flag', iconColor: '#7C3AED' },
  { icon: 'heart', iconColor: '#EF4444' },
  { icon: 'book', iconColor: '#3B82F6' },
  { icon: 'leaf', iconColor: '#22C55E' },
  { icon: 'star', iconColor: '#F59E0B' },
  { icon: 'fitness', iconColor: '#06B6D4' },
] as const;

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getGoalPresentation(goalId: string) {
  const index = hashString(goalId) % GOAL_PRESENTATIONS.length;
  return GOAL_PRESENTATIONS[index];
}
