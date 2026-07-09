const HABIT_PRESENTATIONS = [
  { icon: 'water-outline', iconColor: '#A78BFA' },
  { icon: 'medkit-outline', iconColor: '#4ADE80' },
  { icon: 'walk-outline', iconColor: '#FBBF24' },
  { icon: 'book-outline', iconColor: '#60A5FA' },
  { icon: 'leaf-outline', iconColor: '#A78BFA' },
  { icon: 'barbell-outline', iconColor: '#4ADE80' },
  { icon: 'moon-outline', iconColor: '#A78BFA' },
  { icon: 'heart-outline', iconColor: '#F472B6' },
] as const;

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getHabitPresentation(habitId: string) {
  const index = hashString(habitId) % HABIT_PRESENTATIONS.length;
  return HABIT_PRESENTATIONS[index];
}
