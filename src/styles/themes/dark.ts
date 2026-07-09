import { palette } from '../tokens/colors';
import type { ThemeColors } from './light';

export const darkColors: ThemeColors = {
  background: '#0F1117',
  backgroundSecondary: '#161B26',
  backgroundTertiary: '#1C2230',
  surface: '#1A1F2E',
  surfaceElevated: '#222838',

  textPrimary: '#F1F5F9',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  textInverse: palette.gray900,
  textOnPrimary: palette.white,
  textOnPastel: '#E2E8F0',

  primary: palette.purple500,
  primaryHover: palette.purple400,
  primaryLight: '#2E1065',
  primaryMuted: '#1E1B4B',

  accentLavender: '#2E2540',
  accentMint: '#14291F',
  accentPeach: '#2A1F14',
  accentSky: '#142033',
  accentRose: '#2A1418',
  accentLemon: '#2A2814',

  categoryFocus: '#14291F',
  categoryFocusText: '#86EFAC',
  categoryContent: '#2E2540',
  categoryContentText: '#C4B5FD',
  categoryAdmin: '#2A1F14',
  categoryAdminText: '#FDBA74',
  categoryHabit: '#2A2814',
  categoryHabitText: '#FDE047',
  categoryLearning: '#2A1418',
  categoryLearningText: '#FDA4AF',
  categoryEvent: '#142033',
  categoryEventText: '#93C5FD',

  border: '#2A3142',
  borderStrong: '#374151',
  borderFocus: palette.purple400,

  success: '#4ADE80',
  successBackground: '#14291F',
  warning: '#FBBF24',
  warningBackground: '#2A2214',
  error: '#F87171',
  errorBackground: '#2A1414',
  info: '#60A5FA',
  infoBackground: '#142033',

  disabled: '#374151',
  disabledBackground: '#1C2230',
  overlay: 'rgba(0, 0, 0, 0.6)',

  skeleton: '#2A3142',
  skeletonHighlight: '#374151',
  checkboxChecked: palette.purple500,
  checkboxUnchecked: '#4B5563',
  progressTrack: '#2A3142',
  progressFill: palette.purple500,
  fabBackground: palette.purple600,
  navActive: palette.purple400,
  navInactive: '#64748B',
  quickCapture: palette.purple600,

  transparent: palette.transparent,
};
