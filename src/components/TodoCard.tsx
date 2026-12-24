import Ionicons from '@expo/vector-icons/Ionicons'
import { useRouter } from 'expo-router'
import React from 'react'
import { Pressable, Text, View } from 'react-native'
import { useSettings, type Todo } from '@/context/SettingsContext'
import { formatDate } from '@/utils/formatDate'

const TodoCard = ({ todo }: { todo: Todo }) => {
  const router = useRouter()
  const { completeTodo, deleteTodo } = useSettings()
  const isCompleted = todo.status === 'completed'

  return (
    <View className='mb-4 rounded-2xl border border-slate-700 bg-slate-800 p-4'>
      <View className='flex-row items-start justify-between gap-3'>
        <Text
          className={`flex-1 text-lg font-semibold ${isCompleted ? 'text-slate-500 line-through' : 'text-white'}`}>
          {todo.name}
        </Text>
        <Text
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            isCompleted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-400/20 text-amber-400'
          }`}>
          {todo.status}
        </Text>
      </View>

      {todo.description ? (
        <Text className='mt-2 text-sm text-slate-400'>{todo.description}</Text>
      ) : null}

      <View className='mt-3 flex-row items-center gap-2'>
        <Ionicons name='time-outline' size={14} color='#64748b' />
        <Text className='text-xs text-slate-500'>{formatDate(todo.dueDate)}</Text>
      </View>

      <View className='mt-4 flex-row gap-2 border-t border-slate-700 pt-4'>
        <Pressable
          onPress={() => completeTodo(todo.id)}
          disabled={isCompleted}
          className={`flex-1 flex-row items-center justify-center gap-2 rounded-xl py-2.5 ${
            isCompleted ? 'bg-slate-700/50' : 'bg-emerald-500/15 active:bg-emerald-500/25'
          }`}>
          <Ionicons
            name={isCompleted ? 'checkmark-done-circle' : 'checkmark-circle'}
            size={18}
            color={isCompleted ? '#64748b' : '#34d399'}
          />
          <Text className={`text-sm font-semibold ${isCompleted ? 'text-slate-500' : 'text-emerald-400'}`}>
            {isCompleted ? 'Completed' : 'Complete'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.push(`/todos/create/${todo.id}`)}
          className='items-center justify-center rounded-xl bg-sky-500/15 px-4 active:bg-sky-500/25'>
          <Ionicons name='create-outline' size={18} color='#38bdf8' />
        </Pressable>

        <Pressable
          onPress={() => deleteTodo(todo.id)}
          className='items-center justify-center rounded-xl bg-red-500/15 px-4 active:bg-red-500/25'>
          <Ionicons name='trash-outline' size={18} color='#f87171' />
        </Pressable>
      </View>
    </View>
  )
}

export default TodoCard
