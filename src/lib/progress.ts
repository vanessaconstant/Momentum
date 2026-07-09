import type { Milestone } from '@/types/entities';

export function milestoneCompletion(milestone: Milestone): number {
  if (milestone.status === 'skipped') return 0;
  if (milestone.status === 'completed') return 1;

  if (milestone.milestone_type === 'checkbox') {
    return 0;
  }

  if (milestone.target_value != null && milestone.target_value > 0) {
    const current = milestone.current_value ?? milestone.start_value ?? 0;
    return Math.min(1, Math.max(0, Number(current) / Number(milestone.target_value)));
  }

  if (milestone.status === 'in_progress') return 0.5;
  return 0;
}

export function computeWeightedProgress(milestones: Milestone[]): number {
  const active = milestones.filter((milestone) => milestone.status !== 'skipped');
  if (active.length === 0) return 0;

  const totalWeight = active.reduce((sum, milestone) => sum + Number(milestone.weight), 0);
  if (totalWeight <= 0) return 0;

  const weightedSum = active.reduce(
    (sum, milestone) => sum + milestoneCompletion(milestone) * Number(milestone.weight),
    0,
  );

  return Math.round((weightedSum / totalWeight) * 100);
}

export function computeWeeklyProgressChange(milestones: Milestone[]): number | undefined {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const recentlyCompleted = milestones.filter(
    (milestone) =>
      milestone.completed_at && new Date(milestone.completed_at) >= weekAgo && milestone.status === 'completed',
  );

  if (recentlyCompleted.length === 0) return undefined;

  const progressNow = computeWeightedProgress(milestones);
  const progressBefore = computeWeightedProgress(
    milestones.map((milestone) =>
      recentlyCompleted.some((recent) => recent.id === milestone.id)
        ? { ...milestone, status: 'not_started' as const, current_value: milestone.start_value }
        : milestone,
    ),
  );

  const delta = progressNow - progressBefore;
  return delta > 0 ? delta : undefined;
}
