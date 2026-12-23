import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import TodoForm from '@/components/TodoForm';
import { useSettings } from '@/context/SettingsContext';

export default function EditTodoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getTodo } = useSettings();
  const todo = getTodo(id);

  if (!todo) {
    return (
      <View className="flex-1 items-center justify-center bg-black p-6">
        <Text className="text-base text-zinc-400">Todo not found.</Text>
      </View>
    );
  }

  return <TodoForm todo={todo} />;
}
