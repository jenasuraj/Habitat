import { Text, View } from 'react-native';
import { useSettings } from '@/context/SettingsContext';

export default function ProfileScreen() {
  const { todos } = useSettings();
  const completed = todos.filter((t) => t.status === 'completed').length;

  const stats = [
    { label: 'Total todos', value: todos.length, color: 'text-indigo-400' },
    { label: 'Completed', value: completed, color: 'text-emerald-400' },
  ];

  return (
    <View className="flex-1 bg-black p-5">
      <View className="items-center py-6">
        <View className="h-24 w-24 items-center justify-center rounded-full bg-indigo-500">
          <Text className="text-4xl font-bold text-white">S</Text>
        </View>
        <Text className="mt-4 text-2xl font-bold text-white">Suraj</Text>
      </View>

      <View className="flex-row gap-3">
        {stats.map((stat) => (
          <View
            key={stat.label}
            className="flex-1 items-center rounded-2xl border border-zinc-800 bg-zinc-900 py-6">
            <Text className={`text-4xl font-bold ${stat.color}`}>{stat.value}</Text>
            <Text className="mt-1 text-sm text-zinc-400">{stat.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
