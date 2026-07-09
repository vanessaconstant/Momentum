export interface ApprovalRouteParams {
  goalId?: string;
  draftId?: string;
  projectCount?: number;
  milestoneCount?: number;
  taskCount?: number;
}

function parseCount(value: string | string[] | undefined): number | undefined {
  if (typeof value !== 'string') return undefined;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function parseApprovalRouteParams(
  params: Record<string, string | string[] | undefined>,
): ApprovalRouteParams {
  return {
    goalId: typeof params.goal_id === 'string' ? params.goal_id : undefined,
    draftId: typeof params.draft_id === 'string' ? params.draft_id : undefined,
    projectCount: parseCount(params.project_count),
    milestoneCount: parseCount(params.milestone_count),
    taskCount: parseCount(params.task_count),
  };
}

export function buildApprovalRouteParams(input: {
  goalId: string;
  draftId?: string;
  projectCount: number;
  milestoneCount: number;
  taskCount: number;
}): Record<string, string> {
  return {
    goal_id: input.goalId,
    ...(input.draftId ? { draft_id: input.draftId } : {}),
    project_count: String(input.projectCount),
    milestone_count: String(input.milestoneCount),
    task_count: String(input.taskCount),
  };
}
