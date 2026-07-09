import { createContext, useContext, useMemo } from 'react';

import { componentSizes } from './tokens/componentSizes';
import { iconSizes } from './tokens/iconSizes';
import { palette } from './tokens/colors';
import { radii } from './tokens/radii';
import { shadows } from './tokens/shadows';
import { spacing } from './tokens/spacing';
import { fontSize, fontWeight, lineHeight, typography } from './tokens/typography';
import { darkColors } from './themes/dark';
import { lightColors, ThemeColors } from './themes/light';

export type ColorScheme = 'light' | 'dark';

export interface AppTheme {
  colors: ThemeColors;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
  fontSize: typeof fontSize;
  fontWeight: typeof fontWeight;
  lineHeight: typeof lineHeight;
  shadows: typeof shadows;
  iconSizes: typeof iconSizes;
  componentSizes: typeof componentSizes;
  palette: typeof palette;
  isDark: boolean;
  colorScheme: ColorScheme;
}

export function createAppTheme(colorScheme: ColorScheme): AppTheme {
  return {
    colors: colorScheme === 'dark' ? darkColors : lightColors,
    spacing,
    radii,
    typography,
    fontSize,
    fontWeight,
    lineHeight,
    shadows,
    iconSizes,
    componentSizes,
    palette,
    isDark: colorScheme === 'dark',
    colorScheme,
  };
}

interface ThemeContextValue {
  theme: AppTheme;
  colorScheme: ColorScheme;
  setColorScheme: (scheme: ColorScheme) => void;
  toggleColorScheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): AppTheme {
  const ctx = useContext(ThemeContext);
  if (!ctx) return createAppTheme('light');
  return ctx.theme;
}

export function useThemeControls() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      colorScheme: 'light' as ColorScheme,
      setColorScheme: () => {},
      toggleColorScheme: () => {},
    };
  }
  return {
    colorScheme: ctx.colorScheme,
    setColorScheme: ctx.setColorScheme,
    toggleColorScheme: ctx.toggleColorScheme,
  };
}

export function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useThemeContext must be used within ThemeProvider');
  return ctx;
}

export function useThemedStyles<T>(factory: (theme: AppTheme) => T): T {
  const theme = useTheme();
  return useMemo(() => factory(theme), [theme, factory]);
}
