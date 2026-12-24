import { useLocalSearchParams } from 'expo-router'
import React from 'react'
import { Text, View } from 'react-native'
import TodoForm from '@/components/TodoForm'
import { useSettings } from '@/context/SettingsContext'


const EditTodoScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { todos } = useSettings()
  const todo = todos.find((t) => t.id === Number(id))

  if (!todo) {
    return (
      <View className='flex-1 items-center justify-center bg-slate-900'>
        <Text className='text-slate-400'>Todo not found.</Text>
      </View>
    )
  }

  // key makes the form reset its fields when you edit a different todo.
  return <TodoForm key={todo.id} todo={todo} />
}

export default EditTodoScreen