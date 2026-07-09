import { Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface TaskCountBadgeProps {
  count: number;
}

export function TaskCountBadge({ count }: TaskCountBadgeProps) {
  const theme = useTheme();

  if (count <= 0) return null;

  return (
    <View
      style={{
        minWidth: 22,
        height: 22,
        borderRadius: 11,
        paddingHorizontal: 6,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.primaryMuted,
        borderWidth: 1,
        borderColor: theme.colors.primary,
      }}
    >
      <Text style={{ fontSize: 11, color: theme.colors.primary, fontWeight: theme.fontWeight.semibold }}>
        {count}
      </Text>
    </View>
  );
}
