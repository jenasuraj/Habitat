import { useRouter } from 'expo-router'
import React, { useState } from 'react'
import { Pressable, ScrollView, Text, TextInput } from 'react-native'
import DateTimeField from '@/components/DateTimeField'
import { useSettings, type Todo } from '@/context/SettingsContext'

// Pass a todo to edit it, or nothing to create a new one.
const TodoForm = ({ todo }: { todo?: Todo }) => {
  const router = useRouter()
  const { addTodo, updateTodo } = useSettings()

  const [name, setName] = useState(todo?.name ?? '')
  const [description, setDescription] = useState(todo?.description ?? '')
  const [dueDate, setDueDate] = useState(todo ? new Date(todo.dueDate) : new Date())

  const canSubmit = name.trim().length > 0

  const handleSubmit = () => {
    const input = {
      name: name.trim(),
      description: description.trim(),
      dueDate: dueDate.toISOString(),
    }

    if (todo) {
      updateTodo(todo.id, input)
    } else {
      addTodo(input)
      // Tabs stay mounted, so clear the form for the next todo.
      setName('')
      setDescription('')
      setDueDate(new Date())
    }

    router.push('/todos')
  }

  return (
    <ScrollView className='flex-1 bg-slate-900' contentContainerClassName='p-5'>
      <Text className='mb-6 text-2xl font-bold text-white'>
        {todo ? 'Edit todo' : 'New todo'}
      </Text>

      <Text className='mb-2 text-sm font-medium text-slate-400'>Name</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder='What needs to be done?'
        placeholderTextColor='#64748b'
        className='mb-5 rounded-xl border border-slate-700 bg-slate-800 p-4 text-base text-white'
      />

      <Text className='mb-2 text-sm font-medium text-slate-400'>Description</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder='Add some details'
        placeholderTextColor='#64748b'
        multiline
        textAlignVertical='top'
        className='mb-5 h-32 rounded-xl border border-slate-700 bg-slate-800 p-4 text-base text-white'
      />

      <Text className='mb-2 text-sm font-medium text-slate-400'>Due date & time</Text>
      <DateTimeField value={dueDate} onChange={setDueDate} />

      <Pressable
        onPress={handleSubmit}
        disabled={!canSubmit}
        className={`mt-8 rounded-xl py-4 ${canSubmit ? 'bg-amber-400 active:bg-amber-500' : 'bg-slate-800'}`}>
        <Text
          className={`text-center text-base font-bold ${canSubmit ? 'text-slate-900' : 'text-slate-500'}`}>
          {todo ? 'Save changes' : 'Add todo'}
        </Text>
      </Pressable>
    </ScrollView>
  )
}

export default TodoForm
