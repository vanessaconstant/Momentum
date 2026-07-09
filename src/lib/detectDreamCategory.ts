export type DreamCategory = 'health' | 'business' | 'learning' | 'finance' | 'writing' | 'general';

const CATEGORY_RULES: { category: DreamCategory; patterns: RegExp[] }[] = [
  {
    category: 'health',
    patterns: [
      /\b(weight|pound|fitness|nutrition|workout|exercise|gym|diet|healthy|marathon|run)\b/i,
    ],
  },
  {
    category: 'business',
    patterns: [
      /\b(business|etsy|online store|startup|entrepreneur|shop|sell|company|freelance)\b/i,
    ],
  },
  {
    category: 'learning',
    patterns: [
      /\b(learn|language|korean|spanish|french|school|degree|skill|course|study)\b/i,
    ],
  },
  {
    category: 'finance',
    patterns: [
      /\b(debt|savings|save|house|mortgage|budget|financial|invest|money)\b/i,
    ],
  },
  {
    category: 'writing',
    patterns: [/\b(book|write|blog|content|novel|author|publish)\b/i],
  },
];

/** Local keyword detection until AI categorization is available. */
export function detectDreamCategory(dreamText: string): DreamCategory {
  const text = dreamText.trim();
  if (!text) return 'general';

  for (const rule of CATEGORY_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(text))) {
      return rule.category;
    }
  }

  return 'general';
}
