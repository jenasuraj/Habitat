import { Link } from 'expo-router';
import { Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-white p-6">
      <Text className="text-2xl font-bold">This screen does not exist.</Text>
      <Link href="/" className="mt-4 text-lg text-blue-500">
        Go to home
      </Link>
    </View>
  );
}
