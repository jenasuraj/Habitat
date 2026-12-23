import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { Calendar } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { colors } from '@/constants/theme';
import { useSettings, type Todo } from '@/context/SettingsContext';
import { formatDate } from '@/utils/formatDate';

export default function TodoForm({ todo }: { todo?: Todo }) {
  const { addTodo, updateTodo } = useSettings();
  const isEditing = !!todo;

  const [name, setName] = useState(todo?.name ?? '');
  const [description, setDescription] = useState(todo?.description ?? '');
  const [dueDate, setDueDate] = useState(todo ? new Date(todo.dueDate) : new Date());

  const canSave = name.trim().length > 0;

  // Android has no combined date-time dialog, so pick the date first, then the time.
  const openAndroidPicker = () => {
    DateTimePickerAndroid.open({
      value: dueDate,
      mode: 'date',
      onValueChange: (_, date) => {
        DateTimePickerAndroid.open({
          value: date,
          mode: 'time',
          onValueChange: (_, time) => setDueDate(time),
        });
      },
    });
  };

  const handleSave = () => {
    if (!canSave) return;
    const input = {
      name: name.trim(),
      description: description.trim(),
      dueDate: dueDate.toISOString(),
    };

    if (isEditing) {
      updateTodo(todo.id, input);
      router.back();
    } else {
      addTodo(input);
      router.replace('/todos/list');
    }
  };

  return (
    <ScrollView className="flex-1 bg-black" contentContainerClassName="p-5" keyboardShouldPersistTaps="handled">
      <Text className="mb-2 text-sm font-medium text-zinc-400">Name</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="What needs to be done?"
        placeholderTextColor={colors.muted}
        keyboardAppearance="dark"
        className="mb-5 rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-base text-white"
      />

      <Text className="mb-2 text-sm font-medium text-zinc-400">Description</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Add some details"
        placeholderTextColor={colors.muted}
        keyboardAppearance="dark"
        multiline
        textAlignVertical="top"
        className="mb-5 h-32 rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-base text-white"
      />

      <Text className="mb-2 text-sm font-medium text-zinc-400">Due date & time</Text>
      {Platform.OS === 'ios' ? (
        <View className="flex-row items-center rounded-xl border border-zinc-800 bg-zinc-900 p-3">
          <Calendar size={18} color={colors.muted} />
          <DateTimePicker
            value={dueDate}
            mode="datetime"
            display="compact"
            themeVariant="dark"
            onValueChange={(_, date) => setDueDate(date)}
          />
        </View>
      ) : (
        <Pressable
          onPress={openAndroidPicker}
          className="flex-row items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4 active:bg-zinc-800">
          <Calendar size={18} color={colors.muted} />
          <Text className="text-base text-white">{formatDate(dueDate.toISOString())}</Text>
        </Pressable>
      )}

      <Pressable
        onPress={handleSave}
        disabled={!canSave}
        className={`mt-8 rounded-xl py-4 ${canSave ? 'bg-indigo-500 active:bg-indigo-600' : 'bg-zinc-800'}`}>
        <Text
          className={`text-center text-base font-semibold ${canSave ? 'text-white' : 'text-zinc-500'}`}>
          {isEditing ? 'Save changes' : 'Create todo'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}
