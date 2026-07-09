import { Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

export type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info';
export type BadgeSize = 'sm' | 'md' | 'lg';

export interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
}

export function Badge({ label, variant = 'default', size = 'md' }: BadgeProps) {
  const theme = useTheme();
  const sizeConfig = theme.componentSizes.badge[size];

  const variants: Record<BadgeVariant, { bg: string; text: string }> = {
    default: { bg: theme.colors.backgroundTertiary, text: theme.colors.textSecondary },
    primary: { bg: theme.colors.primaryLight, text: theme.colors.primary },
    success: { bg: theme.colors.successBackground, text: theme.colors.success },
    warning: { bg: theme.colors.warningBackground, text: theme.colors.warning },
    error: { bg: theme.colors.errorBackground, text: theme.colors.error },
    info: { bg: theme.colors.infoBackground, text: theme.colors.info },
  };

  const colors = variants[variant];

  return (
    <View
      style={{
        height: sizeConfig.height,
        paddingHorizontal: sizeConfig.paddingHorizontal,
        borderRadius: theme.radii.full,
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'flex-start',
        backgroundColor: colors.bg,
      }}
    >
      <Text style={{ ...theme.typography.label, fontSize: size === 'sm' ? 10 : theme.fontSize.xs, color: colors.text }}>
        {label}
      </Text>
    </View>
  );
}
