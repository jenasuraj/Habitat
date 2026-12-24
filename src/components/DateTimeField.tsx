import Ionicons from '@expo/vector-icons/Ionicons'
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker'
import React from 'react'
import { Platform, Pressable, Text, View } from 'react-native'
import { formatDate } from '@/utils/formatDate'

interface Props {
  value: Date
  onChange: (date: Date) => void
}

// "2026-12-24T18:30" in local time, the format <input type="datetime-local"> uses.
const toLocalInput = (date: Date) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)

const DateTimeField = ({ value, onChange }: Props) => {
  // Browser: the native picker doesn't exist on web, so use the HTML one.
  if (Platform.OS === 'web') {
    return (
      <input
        type='datetime-local'
        value={toLocalInput(value)}
        onChange={(e) => e.target.value && onChange(new Date(e.target.value))}
        className='rounded-xl border border-slate-700 bg-slate-800 p-4 text-base text-white'
        style={{ colorScheme: 'dark' }}
      />
    )
  }

  // iPhone: one built-in picker for date and time.
  if (Platform.OS === 'ios') {
    return (
      <View className='flex-row items-center rounded-xl border border-slate-700 bg-slate-800 p-3'>
        <Ionicons name='calendar-outline' size={20} color='#94a3b8' />
        <DateTimePicker
          value={value}
          mode='datetime'
          display='compact'
          themeVariant='dark'
          onValueChange={(_, date) => onChange(date)}
        />
      </View>
    )
  }

  // Android: no combined picker, so pick the date first, then the time.
  const openPicker = () => {
    DateTimePickerAndroid.open({
      value,
      mode: 'date',
      onValueChange: (_, date) => {
        DateTimePickerAndroid.open({
          value: date,
          mode: 'time',
          onValueChange: (_, time) => onChange(time),
        })
      },
    })
  }

  return (
    <Pressable
      onPress={openPicker}
      className='flex-row items-center gap-3 rounded-xl border border-slate-700 bg-slate-800 p-4 active:bg-slate-700'>
      <Ionicons name='calendar-outline' size={20} color='#94a3b8' />
      <Text className='text-base text-white'>{formatDate(value.toISOString())}</Text>
    </Pressable>
  )
}

export default DateTimeField
