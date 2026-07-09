import { palette } from '../tokens/colors';

export const lightColors = {
  background: palette.white,
  backgroundSecondary: palette.gray50,
  backgroundTertiary: palette.gray100,
  surface: palette.white,
  surfaceElevated: palette.white,

  textPrimary: palette.gray900,
  textSecondary: palette.gray600,
  textMuted: palette.gray400,
  textInverse: palette.white,
  textOnPrimary: palette.white,
  textOnPastel: palette.gray800,

  primary: palette.purple600,
  primaryHover: palette.purple700,
  primaryLight: palette.purple100,
  primaryMuted: palette.purple50,

  accentLavender: palette.pastelLavender,
  accentMint: palette.pastelMint,
  accentPeach: palette.pastelPeach,
  accentSky: palette.pastelSky,
  accentRose: palette.pastelRose,
  accentLemon: palette.pastelLemon,

  categoryFocus: palette.green100,
  categoryFocusText: '#166534',
  categoryContent: palette.pastelLavender,
  categoryContentText: palette.purple800,
  categoryAdmin: palette.pastelPeach,
  categoryAdminText: '#9A3412',
  categoryHabit: palette.pastelLemon,
  categoryHabitText: '#854D0E',
  categoryLearning: palette.pastelRose,
  categoryLearningText: '#9F1239',
  categoryEvent: palette.pastelSky,
  categoryEventText: '#1E40AF',

  border: palette.gray200,
  borderStrong: palette.gray300,
  borderFocus: palette.purple400,

  success: palette.green500,
  successBackground: palette.green100,
  warning: palette.amber500,
  warningBackground: palette.amber100,
  error: palette.red500,
  errorBackground: palette.red100,
  info: palette.blue500,
  infoBackground: palette.blue100,

  disabled: palette.gray300,
  disabledBackground: palette.gray100,
  overlay: 'rgba(17, 24, 39, 0.4)',

  skeleton: palette.gray200,
  skeletonHighlight: palette.gray100,
  checkboxChecked: palette.purple600,
  checkboxUnchecked: palette.gray300,
  progressTrack: palette.gray200,
  progressFill: palette.purple500,
  fabBackground: palette.purple600,
  navActive: palette.purple600,
  navInactive: palette.gray400,
  quickCapture: palette.purple600,

  transparent: palette.transparent,
} as const;

export type ThemeColors = { [K in keyof typeof lightColors]: string };
