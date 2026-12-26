import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import DateTimeField from '@/components/DateTimeField';
import { STATUS_STYLES } from '@/components/StatusBadge';
import { useHabits, type Habit, type HabitStatus } from '@/context/HabitsContext';
import { getErrorMessage } from '@/lib/api';

const STATUSES: HabitStatus[] = ['pending', 'completed', 'rejected'];

const INPUT_CLASS = 'rounded-xl border border-slate-700 bg-slate-800 p-4 text-base text-white';

interface HabitFormProps {
  habit?: Habit;
}

// Pass a habit to edit it, or nothing to create a new one
export default function HabitForm({ habit }: HabitFormProps) {
  const router = useRouter();
  const { createHabit, updateHabit } = useHabits();
  const [name, setName] = useState(habit?.name ?? '');
  const [description, setDescription] = useState(habit?.description ?? '');
  const [dueDate, setDueDate] = useState(habit ? new Date(habit.dueDate) : new Date());
  const [status, setStatus] = useState<HabitStatus>(habit?.status ?? 'pending');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const canSubmit = name.trim().length > 0 && !saving;
  const resetForm = () => {
    setName('');
    setDescription('');
    setDueDate(new Date());
  };
  const handleSubmit = async () => {
    setSaving(true);
    setError('');
    const input = {
      name: name.trim(),
      description: description.trim(),
      dueDate: dueDate.toISOString(),
    };
    try {
      if (habit) await updateHabit(habit.id, { ...input, status });
      else await createHabit(input);
      // Tabs stay mounted, so clear the form for the next habit
      if (!habit) resetForm();
      router.push('/todos');
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-slate-900"
      contentContainerClassName="p-5"
      keyboardShouldPersistTaps="handled">
      <Text className="text-2xl font-bold text-white">{habit ? 'Edit habit' : 'New habit'}</Text>
      <Text className="mb-6 mt-1 text-slate-400">
        {habit ? 'Update the details or reset its status.' : 'What do you want to build into your day?'}
      </Text>
      <Text className="mb-2 text-sm font-medium text-slate-400">Name</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="e.g. Morning run"
        placeholderTextColor="#64748b"
        className={`mb-5 ${INPUT_CLASS}`}
      />
      <Text className="mb-2 text-sm font-medium text-slate-400">Description</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Add some details"
        placeholderTextColor="#64748b"
        multiline
        textAlignVertical="top"
        className={`mb-5 h-28 ${INPUT_CLASS}`}
      />
      <Text className="mb-2 text-sm font-medium text-slate-400">Due date & time</Text>
      <DateTimeField value={dueDate} onChange={setDueDate} />
      {habit ? (
        <>
          <Text className="mb-2 mt-5 text-sm font-medium text-slate-400">Status</Text>
          <View className="flex-row gap-2">
            {STATUSES.map((s) => (
              <Pressable
                key={s}
                onPress={() => setStatus(s)}
                className={`flex-1 items-center rounded-xl border py-3 ${
                  status === s ? STATUS_STYLES[s].chip : 'border-slate-700 bg-slate-800'
                }`}>
                <Text
                  className={`text-sm font-semibold capitalize ${
                    status === s ? STATUS_STYLES[s].text : 'text-slate-500'
                  }`}>
                  {s}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}
      {error ? <Text className="mt-4 text-sm text-rose-400">{error}</Text> : null}
      <Pressable
        onPress={handleSubmit}
        disabled={!canSubmit}
        className={`mt-8 rounded-xl py-4 ${canSubmit ? 'bg-amber-400 active:bg-amber-500' : 'bg-slate-800'}`}>
        {saving ? (
          <ActivityIndicator color="#0f172a" />
        ) : (
          <Text
            className={`text-center text-base font-bold ${canSubmit ? 'text-slate-900' : 'text-slate-500'}`}>
            {habit ? 'Save changes' : 'Add habit'}
          </Text>
        )}
      </Pressable>
    </ScrollView>
  );
}
