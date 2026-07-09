import { useRouter } from 'expo-router';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GoalListCard } from '@/components/GoalListCard/GoalListCard';
import { ScreenHeader } from '@/components/ScreenHeader/ScreenHeader';
import { mockGoalDetails } from '@/mocks/goals';
import { useTheme } from '@/styles/createTheme';

export default function GoalsScreen() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top']}>
      <ScreenHeader title="Goals" />
      <ScrollView contentContainerStyle={{ paddingBottom: 100, gap: theme.spacing.lg, paddingTop: theme.spacing.md }} showsVerticalScrollIndicator={false}>
        {mockGoalDetails.map((goal) => (
          <GoalListCard
            key={goal.id}
            goal={goal}
            onPress={() => goal.projectId && router.push(`/project/${goal.projectId}`)}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
