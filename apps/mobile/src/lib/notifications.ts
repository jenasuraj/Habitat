import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';
import type { FinalStatus, Habit } from '@/context/HabitsContext';

// Category ids can't contain ":" or "-"
const HABIT_CATEGORY = 'habit_due';

const CHANNEL_ID = 'habits';

// Local notifications only exist on phones; on web every helper does nothing
const SUPPORTED = Platform.OS !== 'web';

export const ACTION_STATUS: Record<string, FinalStatus | undefined> = {
  COMPLETE: 'completed',
  REJECT: 'rejected',
};

if (SUPPORTED) {
  // Show reminders even while the app is open
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export const setupNotifications = async () => {
  if (!SUPPORTED) return false;
  // Android 13+ only shows the permission prompt once a channel exists
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Habit reminders',
      importance: AndroidImportance.MAX,
    });
  }
  // Buttons open the app so the status change is sent reliably on iOS too
  await Notifications.setNotificationCategoryAsync(HABIT_CATEGORY, [
    { identifier: 'COMPLETE', buttonTitle: 'Complete', options: { opensAppToForeground: true } },
    { identifier: 'REJECT', buttonTitle: 'Reject', options: { opensAppToForeground: true } },
  ]);
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
};

const getHabitReminders = async () => {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  return scheduled.filter((n) => typeof n.content.data?.habitId === 'string');
};

const schedule = (habit: Habit) =>
  Notifications.scheduleNotificationAsync({
    content: {
      title: 'Due time reached ⏰',
      body: `"${habit.name}" is due. Did you complete it?`,
      data: { habitId: habit.id },
      categoryIdentifier: HABIT_CATEGORY,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(habit.dueDate),
      channelId: CHANNEL_ID,
    },
  });

const needsReminder = (habit: Habit) =>
  habit.status === 'pending' && new Date(habit.dueDate) > new Date();

export const cancelHabitReminder = async (habitId: string) => {
  if (!SUPPORTED) return;
  const reminders = await getHabitReminders();
  const matches = reminders.filter((n) => n.content.data?.habitId === habitId);
  await Promise.all(matches.map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
};

// Replaces any existing reminder; a habit that's decided or already past due gets none
export const scheduleHabitReminder = async (habit: Habit) => {
  if (!SUPPORTED) return;
  await cancelHabitReminder(habit.id);
  if (needsReminder(habit)) await schedule(habit);
};

// Rebuilds every reminder from the server's list, covering habits made on another device
export const syncHabitReminders = async (habits: Habit[]) => {
  if (!SUPPORTED) return;
  await clearHabitReminders();
  await Promise.all(habits.filter(needsReminder).map(schedule));
};

export const clearHabitReminders = async () => {
  if (!SUPPORTED) return;
  const reminders = await getHabitReminders();
  await Promise.all(reminders.map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
};
