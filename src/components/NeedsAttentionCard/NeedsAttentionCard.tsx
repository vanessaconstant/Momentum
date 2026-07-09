import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { Badge } from '@/components/Badge';
import { useTheme } from '@/styles/createTheme';
import type { MockAttentionItem } from '@/mocks/today';

interface NeedsAttentionCardProps {
  items: MockAttentionItem[];
}

const ACTIONS = ['Do Today', 'Reschedule', 'Snooze', 'Remove'] as const;

export function NeedsAttentionCard({ items }: NeedsAttentionCardProps) {
  const theme = useTheme();

  return (
    <View
      style={{
        marginHorizontal: theme.spacing.lg,
        borderRadius: theme.radii.xl,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.sm,
          padding: theme.spacing.lg,
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.border,
        }}
      >
        <Ionicons color={theme.colors.primary} name="notifications-outline" size={20} />
        <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary, flex: 1 }}>Needs your attention</Text>
        <Badge label={String(items.length)} variant="primary" />
      </View>
      {items.map((item, i) => {
        const linkedTo = item.project ? item.project : item.goal;

        return (
          <View
            key={item.id}
            style={{
              padding: theme.spacing.lg,
              gap: theme.spacing.md,
              borderBottomWidth: i < items.length - 1 ? 1 : 0,
              borderBottomColor: theme.colors.border,
            }}
          >
            <View style={{ gap: theme.spacing.xxs }}>
              <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.medium, color: theme.colors.textPrimary }}>
                {item.title}
              </Text>
              <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
                From {item.originalDate}
                {linkedTo ? ` · ${linkedTo}` : ''}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
              {ACTIONS.map((action) => (
                <Pressable
                  key={action}
                  style={{
                    paddingHorizontal: theme.spacing.md,
                    paddingVertical: theme.spacing.sm,
                    borderRadius: theme.radii.full,
                    backgroundColor: action === 'Do Today' ? theme.colors.primaryMuted : theme.colors.backgroundSecondary,
                    borderWidth: 1,
                    borderColor: action === 'Do Today' ? theme.colors.primary : theme.colors.border,
                  }}
                >
                  <Text
                    style={{
                      ...theme.typography.caption,
                      fontSize: 10,
                      textTransform: 'none',
                      color: action === 'Do Today' ? theme.colors.primary : theme.colors.textSecondary,
                      fontWeight: action === 'Do Today' ? theme.fontWeight.semibold : theme.fontWeight.medium,
                    }}
                  >
                    {action}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        );
      })}
    </View>
  );
}

/** @deprecated Use NeedsAttentionCard */
export const OverdueCard = NeedsAttentionCard;
