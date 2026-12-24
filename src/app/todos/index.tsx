import React from 'react'
import { ScrollView, Text } from 'react-native'
import TodoCard from '@/components/TodoCard'
import { useSettings } from '@/context/SettingsContext'

const TodoListScreen = () => {
  const { todos } = useSettings()

  return (
    <ScrollView className='flex-1 bg-slate-900' contentContainerClassName='p-5'>
      {todos.length === 0 ? (
        <Text className='mt-20 text-center text-slate-500'>
          No todos yet. Add one from the Create tab!
        </Text>
      ) : (
        todos.map((todo) => <TodoCard key={todo.id} todo={todo} />)
      )}
    </ScrollView>
  )
}

export default TodoListScreen
