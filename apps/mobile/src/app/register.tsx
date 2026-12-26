import { Link } from 'expo-router'
import React, { useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput } from 'react-native'
import { useAuth } from '@/context/AuthContext'
import { ApiError } from '@/lib/api'

const RegisterScreen = () => {
  const { signUp } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const canSubmit = name.trim() !== '' && email.trim() !== '' && password.length >= 6 && !loading

  // No redirect here: once signUp sets the session, Stack.Protected opens the app.
  const handleRegister = async () => {
    setError('')
    setLoading(true)
    try {
      await signUp(name.trim(), email.trim(), password)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not reach the server. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScrollView
      className='flex-1 bg-slate-900'
      contentContainerClassName='flex-grow justify-center p-6'
      keyboardShouldPersistTaps='handled'>
      <Text className='text-4xl font-bold text-white'>Create account</Text>
      <Text className='mb-10 mt-2 text-slate-400'>Start tracking your todos</Text>

      <Text className='mb-2 text-sm font-medium text-slate-400'>Name</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder='Your name'
        placeholderTextColor='#64748b'
        className='mb-5 rounded-xl border border-slate-700 bg-slate-800 p-4 text-base text-white'
      />

      <Text className='mb-2 text-sm font-medium text-slate-400'>Email</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder='you@example.com'
        placeholderTextColor='#64748b'
        autoCapitalize='none'
        keyboardType='email-address'
        className='mb-5 rounded-xl border border-slate-700 bg-slate-800 p-4 text-base text-white'
      />

      <Text className='mb-2 text-sm font-medium text-slate-400'>Password</Text>
      <TextInput
        value={password}
        onChangeText={setPassword}
        placeholder='At least 6 characters'
        placeholderTextColor='#64748b'
        secureTextEntry
        className='rounded-xl border border-slate-700 bg-slate-800 p-4 text-base text-white'
      />

      {error ? <Text className='mt-4 text-sm text-red-400'>{error}</Text> : null}

      <Pressable
        onPress={handleRegister}
        disabled={!canSubmit}
        className={`mt-8 rounded-xl py-4 ${canSubmit ? 'bg-amber-400 active:bg-amber-500' : 'bg-slate-800'}`}>
        {loading ? (
          <ActivityIndicator color='#0f172a' />
        ) : (
          <Text className={`text-center text-base font-bold ${canSubmit ? 'text-slate-900' : 'text-slate-500'}`}>
            Create account
          </Text>
        )}
      </Pressable>

      <Text className='mt-6 text-center text-slate-400'>
        Already have an account?{' '}
        <Link href='/login' replace className='font-semibold text-amber-400'>
          Log in
        </Link>
      </Text>
    </ScrollView>
  )
}

export default RegisterScreen
