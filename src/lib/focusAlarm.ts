import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function playFocusSessionCompleteAlarm(): Promise<void> {
  if (Platform.OS === 'ios') {
    const permissions = await Notifications.getPermissionsAsync();
    if (permissions.status !== 'granted') {
      await Notifications.requestPermissionsAsync();
    }
  }

  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Focus session complete',
      body: 'Great work — you stayed focused.',
      sound: 'default',
    },
    trigger: null,
  });
}
