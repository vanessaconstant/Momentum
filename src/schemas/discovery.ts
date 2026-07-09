import { z } from 'zod';

export const dreamDomainSchema = z.enum([
  'health',
  'business',
  'learning',
  'finance',
  'career',
  'writing',
  'general',
]);

export const discoveryAnswerTypeSchema = z.enum([
  'text',
  'number',
  'date',
  'choice',
  'multi_choice',
]);

export const discoveryQuestionOptionSchema = z.object({
  value: z.string(),
  label: z.string(),
});

export const discoveryQuestionSchema = z.object({
  id: z.string(),
  label: z.string(),
  help_text: z.string().nullable(),
  answer_type: discoveryAnswerTypeSchema,
  required: z.boolean(),
  skippable: z.boolean(),
  options: z.array(discoveryQuestionOptionSchema).nullable(),
});

export const discoveryQuestionsResponseSchema = z.object({
  domain: dreamDomainSchema,
  questions: z.array(discoveryQuestionSchema).min(3).max(7),
});

export const discoveryStateSchema = z.object({
  version: z.literal(1),
  domain: dreamDomainSchema,
  source: z.enum(['edge_function', 'fallback']),
  questions: z.array(discoveryQuestionSchema),
  answers: z.record(
    z.union([z.string(), z.array(z.string()), z.null()]),
  ),
  current_question_index: z.number().int().nonnegative(),
  completed_at: z.string().nullable(),
});

export type DiscoveryQuestionsResponseInput = z.infer<typeof discoveryQuestionsResponseSchema>;
export type DiscoveryStateInput = z.infer<typeof discoveryStateSchema>;
