export type DreamDomain =
  | 'health'
  | 'business'
  | 'learning'
  | 'finance'
  | 'career'
  | 'writing'
  | 'general';

export type DiscoveryAnswerType = 'text' | 'number' | 'date' | 'choice' | 'multi_choice';

export interface DiscoveryQuestionOption {
  value: string;
  label: string;
}

export interface DiscoveryQuestion {
  id: string;
  label: string;
  help_text: string | null;
  answer_type: DiscoveryAnswerType;
  required: boolean;
  skippable: boolean;
  options: DiscoveryQuestionOption[] | null;
}

export interface DiscoveryQuestionsPayload {
  domain: DreamDomain;
  questions: DiscoveryQuestion[];
}

export interface DiscoveryQuestionsResponse {
  domain: DreamDomain;
  questions: DiscoveryQuestion[];
}

export type DiscoveryAnswerValue = string | string[] | null;

export interface DiscoveryState {
  version: 1;
  domain: DreamDomain;
  source: 'edge_function' | 'fallback';
  questions: DiscoveryQuestion[];
  answers: Record<string, DiscoveryAnswerValue>;
  current_question_index: number;
  completed_at: string | null;
}

export const DISCOVERY_STATE_VERSION = 1 as const;
