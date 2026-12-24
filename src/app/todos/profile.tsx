import React from 'react'
import { View, Text, Pressable } from 'react-native'
import { useAuth } from '@/context/AuthContext'

const ProfileScreen = () => {
  const { signOut } = useAuth()

  return (
    <View className='flex-1 items-center justify-center bg-slate-900'>
      <View className='h-24 w-24 items-center justify-center rounded-full bg-amber-400'>
        <Text className='text-4xl font-bold text-slate-900'>SJ</Text>
      </View>
      <Text className='mt-5 text-3xl font-bold text-white'>Suraj Jena</Text>

      {/* No redirect needed: clearing the user makes Stack.Protected show login. */}
      <Pressable
        onPress={signOut}
        className='mt-10 rounded-xl border border-red-500/40 px-6 py-3 active:bg-red-500/10'>
        <Text className='font-semibold text-red-400'>Log out</Text>
      </Pressable>
    </View>
  )
}

export default ProfileScreen
