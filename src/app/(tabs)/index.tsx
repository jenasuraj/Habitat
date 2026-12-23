import { Link } from 'expo-router';
import { List, Plus, Settings, X } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { colors } from '@/constants/theme';
import { useSettings } from '@/context/SettingsContext';

export default function TodosScreen() {
  const { isOpen, toggle, todos } = useSettings();
  const pending = todos.filter((t) => t.status === 'pending').length;

  return (
    <View className="flex-1 bg-black p-5">
      <Text className="text-3xl font-bold text-white">Todos</Text>
      <Text className="mt-1 text-zinc-500">
        {pending === 0 ? 'You are all caught up.' : `${pending} pending`}
      </Text>

      {isOpen && (
        <View className="absolute bottom-24 right-6 gap-2">
          <Link href="/todos/create" onPress={toggle} asChild>
            <Pressable className="flex-row items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 active:bg-zinc-800">
              <Plus size={18} color={colors.accent} />
              <Text className="font-medium text-white">New todo</Text>
            </Pressable>
          </Link>
          <Link href="/todos/list" onPress={toggle} asChild>
            <Pressable className="flex-row items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 active:bg-zinc-800">
              <List size={18} color={colors.accent} />
              <Text className="font-medium text-white">All todos</Text>
            </Pressable>
          </Link>
        </View>
      )}

      <Pressable
        className={`absolute bottom-6 right-6 rounded-full p-4 ${
          isOpen ? 'bg-zinc-800' : 'bg-indigo-500 active:bg-indigo-600'
        }`}
        onPress={toggle}>
        {isOpen ? <X size={24} color={colors.danger} /> : <Settings size={24} color={colors.text} />}
      </Pressable>
    </View>
  );
}
