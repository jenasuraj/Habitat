import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import StatusBadge from '@/components/StatusBadge';
import { useHabits, type FinalStatus, type Habit } from '@/context/HabitsContext';
import { getErrorMessage } from '@/lib/api';
import { formatDate } from '@/utils/formatDate';

interface HabitCardProps {
  habit: Habit;
}

export default function HabitCard({ habit }: HabitCardProps) {
  const router = useRouter();
  const { setHabitStatus, deleteHabit } = useHabits();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const isPending = habit.status === 'pending';
  const isOverdue = isPending && new Date(habit.dueDate) < new Date();
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError('');
    await action().catch((e: unknown) => setError(getErrorMessage(e)));
    setBusy(false);
  };
  const handleStatus = (status: FinalStatus) => run(() => setHabitStatus(habit.id, status));
  const handleDelete = () => run(() => deleteHabit(habit.id));

  return (
    <View className="mb-4 rounded-2xl border border-slate-700/70 bg-slate-800/80 p-4">
      <View className="flex-row items-start justify-between gap-3">
        <Text
          className={`flex-1 text-lg font-semibold ${isPending ? 'text-white' : 'text-slate-400'}`}>
          {habit.name}
        </Text>
        <StatusBadge status={habit.status} />
      </View>
      {habit.description ? (
        <Text className="mt-2 text-sm leading-5 text-slate-400">{habit.description}</Text>
      ) : null}
      <View className="mt-3 flex-row items-center gap-2">
        <Ionicons name="time-outline" size={14} color={isOverdue ? '#fb7185' : '#64748b'} />
        <Text className={`text-xs ${isOverdue ? 'text-rose-400' : 'text-slate-500'}`}>
          {isOverdue ? 'Overdue · ' : 'Due '}
          {formatDate(habit.dueDate)}
        </Text>
      </View>
      {error ? <Text className="mt-3 text-xs text-rose-400">{error}</Text> : null}
      <View className="mt-4 flex-row gap-2 border-t border-slate-700/70 pt-4">
        {isPending ? (
          <>
            <Pressable
              onPress={() => handleStatus('completed')}
              disabled={busy}
              className="flex-1 flex-row items-center justify-center gap-2 rounded-xl bg-emerald-500/15 py-2.5 active:bg-emerald-500/25">
              <Ionicons name="checkmark-circle" size={18} color="#34d399" />
              <Text className="text-sm font-semibold text-emerald-400">Complete</Text>
            </Pressable>
            <Pressable
              onPress={() => handleStatus('rejected')}
              disabled={busy}
              className="flex-1 flex-row items-center justify-center gap-2 rounded-xl bg-rose-500/15 py-2.5 active:bg-rose-500/25">
              <Ionicons name="close-circle" size={18} color="#fb7185" />
              <Text className="text-sm font-semibold text-rose-400">Reject</Text>
            </Pressable>
          </>
        ) : (
          <View className="flex-1 flex-row items-center justify-center gap-2 rounded-xl bg-slate-700/40 py-2.5">
            <Ionicons name="lock-closed" size={14} color="#64748b" />
            <Text className="text-xs font-medium text-slate-500">Locked · edit to change</Text>
          </View>
        )}
        <Pressable
          onPress={() => router.push(`/todos/create/${habit.id}`)}
          disabled={busy}
          className="items-center justify-center rounded-xl bg-sky-500/15 px-4 active:bg-sky-500/25">
          <Ionicons name="create-outline" size={18} color="#38bdf8" />
        </Pressable>
        <Pressable
          onPress={handleDelete}
          disabled={busy}
          className="w-12 items-center justify-center rounded-xl bg-red-500/15 active:bg-red-500/25">
          {busy ? (
            <ActivityIndicator size="small" color="#f87171" />
          ) : (
            <Ionicons name="trash-outline" size={18} color="#f87171" />
          )}
        </Pressable>
      </View>
    </View>
  );
}
