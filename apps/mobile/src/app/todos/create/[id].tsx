import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import HabitForm from '@/components/HabitForm';
import { useHabits } from '@/context/HabitsContext';

export default function EditHabitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { habits, loading, loadHabits } = useHabits();
  const habit = habits.find((h) => h.id === id);
  // Opened directly (e.g. a deep link) before the list was ever loaded
  useFocusEffect(
    useCallback(() => {
      if (habits.length === 0) void loadHabits().catch(() => null);
    }, [habits.length, loadHabits]),
  );

  if (!habit) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-900">
        {loading ? (
          <ActivityIndicator color="#fbbf24" />
        ) : (
          <Text className="text-slate-400">Habit not found.</Text>
        )}
      </View>
    );
  }

  // key resets the form's fields when a different habit is edited
  return <HabitForm key={habit.id} habit={habit} />;
}
