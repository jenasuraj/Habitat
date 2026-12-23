import { ScrollView, Text } from 'react-native';
import TodoCard from '@/components/TodoCard';
import { useSettings } from '@/context/SettingsContext';

export default function CompletedScreen() {
  const { todos } = useSettings();
  const completed = todos.filter((t) => t.status === 'completed');

  return (
    <ScrollView className="flex-1 bg-black" contentContainerClassName="p-5">
      {completed.length === 0 ? (
        <Text className="mt-16 text-center text-zinc-500">No completed todos yet.</Text>
      ) : (
        completed.map((todo) => <TodoCard key={todo.id} todo={todo} />)
      )}
    </ScrollView>
  );
}
