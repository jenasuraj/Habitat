import React from 'react'
import { View, Text, Pressable } from 'react-native'
import { useRouter } from 'expo-router'
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'

const HomeScreen = () => {

  const router = useRouter()

  return (
    <View className='w-full min-h-full bg-slate-900 flex items-center justify-center flex-col'>
      <View className='flex-row items-center gap-3'>
        <Text className='text-gray-300 text-4xl'>Hello world</Text>
        <MaterialCommunityIcons name='hand-wave' size={36} color='#fbbf24' />
      </View>
      <Pressable className='mt-5 border border-gray-500 px-3 py-1 rounded-lg'
        onPress={()=>router.push("/todos")}>
        <Text className='text-gray-300 text-lg'>Open App</Text>
      </Pressable>
    </View>
  )
}

export default HomeScreen