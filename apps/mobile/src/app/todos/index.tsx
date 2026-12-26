import { Link, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import HabitCard from '@/components/HabitCard';
import { STATUS_STYLES } from '@/components/StatusBadge';
import { useHabits, type HabitStatus } from '@/context/HabitsContext';
import { getErrorMessage } from '@/lib/api';
const SUMMARY: HabitStatus[] = ['pending', 'completed', 'rejected'];



export default function HabitListScreen() {
  const { habits, loading, loadHabits } = useHabits();
  const [error, setError] = useState('');

  const refresh = useCallback(() => {
    setError('');
    loadHabits().catch((e: unknown) => setError(getErrorMessage(e)));
  }, [loadHabits]);
  // Tabs stay mounted, so reload every time this tab comes into view
  useFocusEffect(refresh);


  {/**ScrollView renders all its children, even the ones far off screen. With 1,000 habits, that's 1,000 cards built and kept in memory, which makes the app slow and uses lots of memory.
  FlatList only renders what's on screen, plus a small buffer above and below. As you scroll, it creates the cards coming into view and drops the ones far away. With 1,000 habits, maybe 15 cards exist at any moment. 
  */}

  return (
    <ScrollView
      className="flex-1 bg-slate-900"
      contentContainerClassName="p-5"
      refreshControl={
        <RefreshControl
          refreshing={loading && habits.length > 0}
          onRefresh={refresh}
          tintColor="#fbbf24"
        />
      }>
      <View className="mb-5 flex-row gap-3">
        {SUMMARY.map((status) => (
          <View
            key={status}
            className={`flex-1 items-center rounded-2xl border py-3 ${STATUS_STYLES[status].chip}`}>
            <Text className={`text-2xl font-bold ${STATUS_STYLES[status].text}`}>
              {habits.filter((h) => h.status === status).length}
            </Text>
            <Text className="mt-0.5 text-xs capitalize text-slate-400">{status}</Text>
          </View>
        ))}
      </View>

      {error ? (
        <View className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4">
          <Text className="text-sm text-rose-400">{error}</Text>
          <Pressable onPress={refresh} className="mt-2">
            <Text className="text-sm font-semibold text-amber-400">Try again</Text>
          </Pressable>
        </View>
      ) : null}
      {loading && habits.length === 0 ? <ActivityIndicator className="mt-16" color="#fbbf24" /> : null}
      {!loading && !error && habits.length === 0 ? (
        <View className="mt-16 items-center">
          <Text className="text-lg font-semibold text-white">No habits yet</Text>
          <Text className="mt-1 text-slate-500">Start with one small thing.</Text>
          <Link href="/todos/create" asChild>
            <Pressable className="mt-6 rounded-xl bg-amber-400 px-6 py-3 active:bg-amber-500">
              <Text className="font-bold text-slate-900">Create a habit</Text>
            </Pressable>
          </Link>
        </View>
      ) : null}
      {habits.map((habit) => (
        <HabitCard key={habit.id} habit={habit} />
      ))}
    </ScrollView>
  );
}