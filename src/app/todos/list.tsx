import { Link } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import TodoCard from '@/components/TodoCard';
import { colors } from '@/constants/theme';
import { useSettings } from '@/context/SettingsContext';

export default function TodoListScreen() {
  const { todos } = useSettings();

  return (
    <View className="flex-1 bg-black">
      <ScrollView contentContainerClassName="p-5 pb-28">
        {todos.length === 0 ? (
          <Text className="mt-16 text-center text-zinc-500">No todos yet. Create your first one!</Text>
        ) : (
          todos.map((todo) => <TodoCard key={todo.id} todo={todo} />)
        )}
      </ScrollView>

      <Link href="/todos/create" asChild>
        <Pressable className="absolute bottom-8 right-6 h-14 w-14 items-center justify-center rounded-full bg-indigo-500 active:bg-indigo-600">
          <Plus size={26} color={colors.text} />
        </Pressable>
      </Link>
    </View>
  );
}
