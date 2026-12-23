import { router } from 'expo-router';
import { Calendar, Check, Pencil, RotateCcw, Trash2 } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { colors } from '@/constants/theme';
import { useSettings, type Todo } from '@/context/SettingsContext';
import { formatDate } from '@/utils/formatDate';

export default function TodoCard({ todo }: { todo: Todo }) {
  const { toggleStatus, deleteTodo } = useSettings();
  const isCompleted = todo.status === 'completed';

  return (
    <View className="mb-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
      <View className="flex-row items-start justify-between gap-3">
        <Text
          className={`flex-1 text-lg font-semibold ${
            isCompleted ? 'text-zinc-500 line-through' : 'text-white'
          }`}>
          {todo.name}
        </Text>
        <View
          className={`rounded-full px-3 py-1 ${
            isCompleted ? 'bg-emerald-500/15' : 'bg-amber-500/15'
          }`}>
          <Text
            className={`text-xs font-semibold capitalize ${
              isCompleted ? 'text-emerald-400' : 'text-amber-400'
            }`}>
            {todo.status}
          </Text>
        </View>
      </View>

      {todo.description ? (
        <Text className="mt-2 text-sm text-zinc-400">{todo.description}</Text>
      ) : null}

      <View className="mt-3 flex-row items-center gap-2">
        <Calendar size={14} color={colors.muted} />
        <Text className="text-xs text-zinc-500">{formatDate(todo.dueDate)}</Text>
      </View>

      <View className="mt-4 flex-row gap-2 border-t border-zinc-800 pt-4">
        <Pressable
          onPress={() => toggleStatus(todo.id)}
          className="flex-1 flex-row items-center justify-center gap-2 rounded-xl bg-zinc-800 py-2.5 active:bg-zinc-700">
          {isCompleted ? (
            <RotateCcw size={16} color={colors.text} />
          ) : (
            <Check size={16} color={colors.success} />
          )}
          <Text className="text-sm font-medium text-white">
            {isCompleted ? 'Undo' : 'Complete'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.push(`/todos/create/${todo.id}`)}
          className="items-center justify-center rounded-xl bg-zinc-800 px-4 active:bg-zinc-700">
          <Pencil size={16} color={colors.accent} />
        </Pressable>

        <Pressable
          onPress={() => deleteTodo(todo.id)}
          className="items-center justify-center rounded-xl bg-red-500/10 px-4 active:bg-red-500/20">
          <Trash2 size={16} color={colors.danger} />
        </Pressable>
      </View>
    </View>
  );
}
