/**
 * Raw color palette — the only place hex/rgba values live.
 * Components must use semantic colors from semantic.ts, not these directly.
 */
export const palette = {
  white: '#FFFFFF',
  black: '#000000',

  // Purple primary scale
  purple50: '#F5F3FF',
  purple100: '#EDE9FE',
  purple200: '#DDD6FE',
  purple300: '#C4B5FD',
  purple400: '#A78BFA',
  purple500: '#8B5CF6',
  purple600: '#7C3AED',
  purple700: '#6D28D9',
  purple800: '#5B21B6',
  purple900: '#4C1D95',

  // Neutrals
  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827',

  // Soft pastel support colors
  pastelLavender: '#EDE9FE',
  pastelMint: '#D1FAE5',
  pastelPeach: '#FFEDD5',
  pastelSky: '#DBEAFE',
  pastelRose: '#FFE4E6',
  pastelLemon: '#FEF9C3',

  // Status
  green500: '#22C55E',
  green100: '#DCFCE7',
  amber500: '#F59E0B',
  amber100: '#FEF3C7',
  red500: '#EF4444',
  red100: '#FEE2E2',
  blue500: '#3B82F6',
  blue100: '#DBEAFE',

  transparent: 'transparent',
} as const;

export type PaletteColor = keyof typeof palette;
