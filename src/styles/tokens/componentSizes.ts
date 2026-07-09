export const componentSizes = {
  button: {
    sm: { height: 36, paddingHorizontal: 14, iconSize: 16 },
    md: { height: 44, paddingHorizontal: 20, iconSize: 18 },
    lg: { height: 52, paddingHorizontal: 24, iconSize: 20 },
  },
  iconButton: {
    sm: { size: 32, iconSize: 16 },
    md: { size: 40, iconSize: 20 },
    lg: { size: 48, iconSize: 24 },
  },
  input: {
    sm: { height: 36, paddingHorizontal: 12 },
    md: { height: 44, paddingHorizontal: 14 },
    lg: { height: 52, paddingHorizontal: 16 },
  },
  badge: {
    sm: { height: 20, paddingHorizontal: 8 },
    md: { height: 24, paddingHorizontal: 10 },
    lg: { height: 28, paddingHorizontal: 12 },
  },
  listItem: {
  minHeight: 56,
  paddingHorizontal: 16,
  paddingVertical: 12,
  },
  bottomNav: {
    height: 64,
    iconSize: 24,
  },
  fab: {
    size: 56,
    iconSize: 24,
  },
  checkbox: {
    size: 22,
  },
  progressBar: {
    height: 8,
    sm: 4,
    md: 8,
    lg: 12,
  },
  circularProgress: {
    sm: 32,
    md: 48,
    lg: 64,
  },
  skeleton: {
    sm: 12,
    md: 16,
    lg: 24,
  },
} as const;

export type ComponentSize = 'sm' | 'md' | 'lg';
