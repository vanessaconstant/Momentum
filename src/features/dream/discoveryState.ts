import type { Json } from '@/types/supabase';
import {
  DISCOVERY_STATE_VERSION,
  type DiscoveryAnswerValue,
  type DiscoveryQuestion,
  type DiscoveryQuestionsResponse,
  type DiscoveryState,
  type DreamDomain,
} from '@/types/discovery';
import { discoveryQuestionsResponseSchema, discoveryStateSchema } from '@/schemas/discovery';

export function parseDiscoveryState(raw: Json | null | undefined): DiscoveryState | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const parsed = discoveryStateSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export function createEmptyDiscoveryState(
  response: DiscoveryQuestionsResponse,
  source: DiscoveryState['source'],
): DiscoveryState {
  return {
    version: DISCOVERY_STATE_VERSION,
    domain: response.domain,
    source,
    questions: response.questions,
    answers: {},
    current_question_index: 0,
    completed_at: null,
  };
}

export function getResumeQuestionIndex(state: DiscoveryState): number {
  const savedIndex = state.current_question_index;
  if (savedIndex >= 0 && savedIndex < state.questions.length) {
    const current = state.questions[savedIndex];
    const answer = state.answers[current.id];
    const hasAnswer =
      answer !== undefined &&
      answer !== null &&
      !(Array.isArray(answer) && answer.length === 0) &&
      answer !== '';

    if (!hasAnswer) return savedIndex;
  }

  const firstUnanswered = state.questions.findIndex((question) => {
    const answer = state.answers[question.id];
    if (answer === undefined || answer === null) return true;
    if (Array.isArray(answer)) return answer.length === 0;
    return answer.trim() === '';
  });

  return firstUnanswered === -1 ? Math.max(state.questions.length - 1, 0) : firstUnanswered;
}

export function isDiscoveryComplete(state: DiscoveryState): boolean {
  if (state.completed_at) return true;

  return state.questions.every((question) => {
    if (!question.required) return true;
    const answer = state.answers[question.id];
    if (answer === undefined || answer === null) return false;
    if (Array.isArray(answer)) return answer.length > 0;
    return String(answer).trim().length > 0;
  });
}

export function getAnswerForQuestion(
  state: DiscoveryState,
  questionId: string,
): DiscoveryAnswerValue {
  return state.answers[questionId] ?? null;
}

export function setAnswerForQuestion(
  state: DiscoveryState,
  questionId: string,
  value: DiscoveryAnswerValue,
): DiscoveryState {
  return {
    ...state,
    answers: { ...state.answers, [questionId]: value },
  };
}

export function discoveryStateToJson(state: DiscoveryState): Record<string, unknown> {
  return state as unknown as Record<string, unknown>;
}

export function validateAnswerForQuestion(
  question: DiscoveryQuestion,
  value: DiscoveryAnswerValue,
): string | null {
  if (value === null || value === undefined) {
    if (question.required && !question.skippable) {
      return 'This question needs an answer before continuing.';
    }
    return null;
  }

  if (question.answer_type === 'multi_choice') {
    if (!Array.isArray(value) || value.length === 0) {
      return question.required ? 'Select at least one option.' : null;
    }
    return null;
  }

  const text = String(value).trim();
  if (!text) {
    return question.required && !question.skippable
      ? 'This question needs an answer before continuing.'
      : null;
  }

  if (question.answer_type === 'number' && Number.isNaN(Number(text))) {
    return 'Enter a valid number.';
  }

  if (question.answer_type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return 'Use date format YYYY-MM-DD.';
  }

  return null;
}

export function classifyDreamDomain(
  dreamText: string,
  dreamCategory?: string | null,
): DreamDomain {
  const normalizedCategory = dreamCategory?.toLowerCase();
  const validDomains: DreamDomain[] = [
    'health',
    'business',
    'learning',
    'finance',
    'career',
    'writing',
    'general',
  ];
  if (normalizedCategory && validDomains.includes(normalizedCategory as DreamDomain)) {
    return normalizedCategory as DreamDomain;
  }

  const text = dreamText.toLowerCase();
  if (/\b(weight|pound|fitness|nutrition|workout|exercise|gym|diet|healthy)\b/.test(text)) {
    return 'health';
  }
  if (/\b(business|etsy|online store|startup|entrepreneur|shop|sell)\b/.test(text)) {
    return 'business';
  }
  if (/\b(learn|language|korean|spanish|school|degree|skill|course|study)\b/.test(text)) {
    return 'learning';
  }
  if (/\b(debt|savings|save|house|mortgage|budget|invest|money)\b/.test(text)) {
    return 'finance';
  }
  if (/\b(career|job|promotion|resume|interview|salary|work)\b/.test(text)) {
    return 'career';
  }
  if (/\b(book|write|blog|content|novel|author|publish)\b/.test(text)) {
    return 'writing';
  }
  return 'general';
}

export function normalizeDiscoveryResponse(data: unknown): DiscoveryQuestionsResponse {
  return discoveryQuestionsResponseSchema.parse(data);
}
