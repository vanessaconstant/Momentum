import { z } from 'zod';

export const planApprovalSuccessSchema = z.object({
  success: z.literal(true),
  goal_id: z.string().uuid(),
  project_count: z.number().int().nonnegative(),
  milestone_count: z.number().int().nonnegative(),
  task_count: z.number().int().nonnegative(),
});

export const planApprovalErrorSchema = z.object({
  success: z.literal(false),
  error: z.string(),
  message: z.string(),
});

export const planApprovalResponseSchema = z.union([
  planApprovalSuccessSchema,
  planApprovalErrorSchema,
]);

export type PlanApprovalSuccess = z.infer<typeof planApprovalSuccessSchema>;
export type PlanApprovalError = z.infer<typeof planApprovalErrorSchema>;
export type PlanApprovalResponse = z.infer<typeof planApprovalResponseSchema>;

export function parsePlanApprovalResponse(data: unknown): PlanApprovalResponse {
  return planApprovalResponseSchema.parse(data);
}
