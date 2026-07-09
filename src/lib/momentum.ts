export type MomentumLevel = 'strong' | 'building' | 'needs-attention';

export function getMomentumLabel(momentum: MomentumLevel): string {
  const labels: Record<MomentumLevel, string> = {
    strong: 'Strong',
    building: 'Building',
    'needs-attention': 'Needs attention',
  };
  return labels[momentum];
}

export function computeMomentumFromStreaks(streaks: number[]): MomentumLevel | undefined {
  if (streaks.length === 0) return undefined;

  const average = streaks.reduce((sum, streak) => sum + streak, 0) / streaks.length;
  if (average >= 7) return 'strong';
  if (average >= 2) return 'building';
  return 'needs-attention';
}
