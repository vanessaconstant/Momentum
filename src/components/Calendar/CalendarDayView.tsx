import { Text, View } from 'react-native';

import { CalendarItemCard } from '@/components/Calendar/CalendarItemCard';
import { useOpenReschedule } from '@/hooks/useOpenReschedule';
import { getCalendarItemRoute } from '@/lib/calendarNavigation';
import { groupDayViewItems } from '@/lib/calendarView';
import { useTheme } from '@/styles/createTheme';
import type { CalendarItem } from '@/types/calendar';
import { useRouter, type Href } from 'expo-router';

interface CalendarDayViewProps {
  items: CalendarItem[];
}

export function CalendarDayView({ items }: CalendarDayViewProps) {
  const theme = useTheme();
  const router = useRouter();
  const { openCalendarItem } = useOpenReschedule();
  const { allDay, timed, unscheduled } = groupDayViewItems(items);

  const renderSection = (title: string, sectionItems: CalendarItem[]) => {
    if (sectionItems.length === 0) return null;
    return (
      <View style={{ gap: theme.spacing.sm }}>
        <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>{title}</Text>
        {sectionItems.map((item) => (
          <CalendarItemCard
            key={item.id}
            item={item}
            onPress={() => router.push(getCalendarItemRoute(item) as Href)}
            onReschedule={() => openCalendarItem(item)}
          />
        ))}
      </View>
    );
  };

  if (items.length === 0) {
    return (
      <Text style={{ ...theme.typography.body, color: theme.colors.textMuted, paddingHorizontal: theme.spacing.lg }}>
        No items planned.
      </Text>
    );
  }

  return (
    <View style={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.lg }}>
      {renderSection('ALL DAY', allDay)}
      {renderSection('SCHEDULED', timed)}
      {renderSection('PLANNED', unscheduled)}
    </View>
  );
}
