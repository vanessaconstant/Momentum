import { Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { CalendarTimeBlock } from '@/components/Calendar/CalendarTimeBlock';
import { useOpenReschedule } from '@/hooks/useOpenReschedule';
import { getCalendarItemRoute } from '@/lib/calendarNavigation';
import { sortCalendarItems } from '@/lib/calendarView';
import { formatDayHeading } from '@/lib/dateUtils';
import { useTheme } from '@/styles/createTheme';
import type { CalendarItem } from '@/types/calendar';

interface SelectedDayAgendaProps {
  items: CalendarItem[];
  selectedDate: Date;
}

export function SelectedDayAgenda({ items, selectedDate }: SelectedDayAgendaProps) {
  const theme = useTheme();
  const router = useRouter();
  const { openCalendarItem } = useOpenReschedule();
  const sorted = sortCalendarItems(items);

  return (
    <View style={{ paddingHorizontal: theme.spacing.lg, gap: theme.spacing.md }}>
      <Text style={{ ...theme.typography.label, color: theme.colors.textSecondary }}>
        {formatDayHeading(selectedDate).toUpperCase()}
      </Text>
      {sorted.length === 0 ? (
        <Text style={{ ...theme.typography.body, color: theme.colors.textMuted }}>
          Nothing planned for this day.
        </Text>
      ) : (
        sorted.map((item) => (
          <CalendarTimeBlock
            key={item.id}
            item={item}
            onPress={() => router.push(getCalendarItemRoute(item) as Href)}
            onLongPress={() => openCalendarItem(item)}
          />
        ))
      )}
    </View>
  );
}
