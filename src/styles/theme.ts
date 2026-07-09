import { palette } from './tokens/colors';
import { componentSizes } from './tokens/componentSizes';
import { iconSizes } from './tokens/iconSizes';
import { radii } from './tokens/radii';
import { semanticColors } from './tokens/semantic';
import { shadows } from './tokens/shadows';
import { spacing } from './tokens/spacing';
import { fontSize, fontWeight, lineHeight, typography } from './tokens/typography';

/**
 * Centralized Momentum design tokens.
 * Import from `@/styles/theme` — components must not hardcode colors.
 */
export const theme = {
  palette,
  colors: semanticColors,
  spacing,
  radii,
  typography,
  fontSize,
  fontWeight,
  lineHeight,
  shadows,
  iconSizes,
  componentSizes,
} as const;

export type Theme = typeof theme;

// Re-export token types for convenience
export type { PaletteColor } from './tokens/colors';
export type { SemanticColor } from './tokens/semantic';
export type { Spacing } from './tokens/spacing';
export type { Radius } from './tokens/radii';
export type { TypographyVariant } from './tokens/typography';
export type { Shadow } from './tokens/shadows';
export type { IconSize } from './tokens/iconSizes';
export type { ComponentSize } from './tokens/componentSizes';

// Legacy named exports for gradual migration
export { palette, semanticColors as colors, spacing, radii, typography, shadows, iconSizes, componentSizes };
