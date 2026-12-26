import { useLastNotificationResponse, clearLastNotificationResponse } from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { useHabits } from '@/context/HabitsContext';
import { ACTION_STATUS, setupNotifications } from '@/lib/notifications';

/**
 * Renders nothing. Asks for notification permission once signed in, and acts on taps on a
 * habit reminder: Complete / Reject update the status, a tap on the body opens the list.
 * Also handles the tap that launched a closed app, since that response is kept until cleared.
 */
export default function HabitReminders() {
  const router = useRouter();
  const { setHabitStatus } = useHabits();
  const response = useLastNotificationResponse();
  const handledId = useRef<string | null>(null);
  useEffect(() => {
    void setupNotifications().catch(() => null);
  }, []);
  useEffect(() => {
    if (!response) return;
    const { identifier, content } = response.notification.request;
    // The same response can arrive again on re-render before the clear lands
    if (handledId.current === identifier) return;
    handledId.current = identifier;
    clearLastNotificationResponse();
    const habitId = content.data?.habitId;
    if (typeof habitId !== 'string') return;
    const status = ACTION_STATUS[response.actionIdentifier];
    // 409 here just means it was already decided in the app, so there is nothing to show
    if (status) void setHabitStatus(habitId, status).catch(() => null);
    router.push('/todos');
  }, [response, router, setHabitStatus]);
  return null;
}
