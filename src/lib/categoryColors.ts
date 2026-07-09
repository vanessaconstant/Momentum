import type { AppTheme } from '@/styles/createTheme';
import type { TaskCategory } from '@/mocks/today';

export function getCategoryColors(theme: AppTheme, category: TaskCategory) {
  const map: Record<TaskCategory, { bg: string; text: string; border: string }> = {
    focus: { bg: theme.colors.categoryFocus, text: theme.colors.categoryFocusText, border: theme.colors.success },
    content: { bg: theme.colors.categoryContent, text: theme.colors.categoryContentText, border: theme.colors.primary },
    admin: { bg: theme.colors.categoryAdmin, text: theme.colors.categoryAdminText, border: theme.colors.warning },
    habit: { bg: theme.colors.categoryHabit, text: theme.colors.categoryHabitText, border: theme.colors.warning },
    learning: { bg: theme.colors.categoryLearning, text: theme.colors.categoryLearningText, border: theme.colors.error },
    event: { bg: theme.colors.categoryEvent, text: theme.colors.categoryEventText, border: theme.colors.info },
  };
  return map[category];
}
