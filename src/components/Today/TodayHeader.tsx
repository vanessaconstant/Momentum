import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '@/styles/createTheme';

interface TodayHeaderProps {
  greetingLine: string;
  nameLine: string;
  dateLabel: string;
  avatarInitial: string;
  showNotificationDot?: boolean;
  onNotificationsPress?: () => void;
  onAvatarPress?: () => void;
}

export function TodayHeader({
  greetingLine,
  nameLine,
  dateLabel,
  avatarInitial,
  showNotificationDot = true,
  onNotificationsPress,
  onAvatarPress,
}: TodayHeaderProps) {
  const theme = useTheme();

  return (
    <View style={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ ...theme.typography.h2, color: theme.colors.textPrimary, fontWeight: theme.fontWeight.regular }}>
            {greetingLine}
          </Text>
          <Text style={{ ...theme.typography.h1, color: theme.colors.primary }}>{nameLine}</Text>
          <Text style={{ ...theme.typography.body, color: theme.colors.textMuted, marginTop: theme.spacing.xs }}>
            {dateLabel}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: theme.spacing.sm, alignItems: 'center' }}>
          <Pressable
            onPress={onNotificationsPress}
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: theme.colors.backgroundSecondary,
              borderWidth: 1,
              borderColor: theme.colors.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons color={theme.colors.textPrimary} name="notifications-outline" size={20} />
            {showNotificationDot ? (
              <View
                style={{
                  position: 'absolute',
                  top: 9,
                  right: 9,
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: theme.colors.primary,
                }}
              />
            ) : null}
          </Pressable>
          <Pressable
            onPress={onAvatarPress}
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: theme.colors.primaryMuted,
              borderWidth: 1,
              borderColor: theme.colors.primary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.primary }}>
              {avatarInitial}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export function buildTodayHeaderLines(displayName?: string | null) {
  const now = new Date();
  const hour = now.getHours();
  const greetingLine = hour < 12 ? 'Good morning,' : hour < 17 ? 'Good afternoon,' : 'Good evening,';
  const firstName = displayName?.trim().split(/\s+/)[0] ?? 'there';
  const nameLine = `${firstName} ☀️`;
  const dateLabel = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  return { greetingLine, nameLine, dateLabel, firstName };
}
