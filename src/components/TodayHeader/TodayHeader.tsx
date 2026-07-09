import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface TodayHeaderProps {
  greeting: string;
  dateLabel: string;
  supportiveCopy: string;
  onNotificationsPress?: () => void;
  showNotificationDot?: boolean;
}

export function TodayHeader({
  greeting,
  dateLabel,
  supportiveCopy,
  onNotificationsPress,
  showNotificationDot = false,
}: TodayHeaderProps) {
  const theme = useTheme();

  return (
    <View
      style={{
        paddingHorizontal: theme.spacing.lg,
        paddingTop: theme.spacing.md,
        paddingBottom: theme.spacing.sm,
        gap: theme.spacing.sm,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <View style={{ flex: 1, gap: theme.spacing.xs }}>
          <Text style={{ ...theme.typography.h2, color: theme.colors.textPrimary }}>{greeting}</Text>
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>{dateLabel}</Text>
        </View>
        <Pressable
          accessibilityLabel="Notifications"
          accessibilityRole="button"
          hitSlop={8}
          onPress={onNotificationsPress}
          style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
        >
          <View>
            <Ionicons color={theme.colors.textPrimary} name="notifications-outline" size={24} />
            {showNotificationDot ? (
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: theme.colors.error,
                }}
              />
            ) : null}
          </View>
        </Pressable>
      </View>
      <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>{supportiveCopy}</Text>
    </View>
  );
}

function getTimeGreeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function buildTodayHeaderCopy(displayName?: string | null) {
  const now = new Date();
  const firstName = displayName?.trim().split(/\s+/)[0];
  const greeting = firstName ? `${getTimeGreeting(now)}, ${firstName}` : getTimeGreeting(now);
  const dateLabel = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return {
    greeting,
    dateLabel,
    supportiveCopy: 'One clear step at a time. You’ve got this.',
  };
}
