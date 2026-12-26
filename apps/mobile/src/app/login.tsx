import { Link } from 'expo-router'
import React, { useState } from 'react'
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native'
import { useAuth } from '@/context/AuthContext'

const LoginScreen = () => {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const canSubmit = email.trim() !== '' && password !== '' && !loading

  // No redirect here: once signIn sets the user, Stack.Protected opens the app.
  const handleLogin = async () => {
    setError('')
    setLoading(true)
    try {
      await signIn(email.trim(), password)
    } catch {
      setError('Login failed. Check your email and password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <View className='flex-1 justify-center bg-slate-900 p-6'>
      <Text className='text-4xl font-bold text-white'>Welcome back</Text>
      <Text className='mb-10 mt-2 text-slate-400'>Log in to see your habits</Text>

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
        placeholder='••••••••'
        placeholderTextColor='#64748b'
        secureTextEntry
        className='rounded-xl border border-slate-700 bg-slate-800 p-4 text-base text-white'
      />

      {error ? <Text className='mt-4 text-sm text-red-400'>{error}</Text> : null}

      <Pressable
        onPress={handleLogin}
        disabled={!canSubmit}
        className={`mt-8 rounded-xl py-4 ${canSubmit ? 'bg-amber-400 active:bg-amber-500' : 'bg-slate-800'}`}>
        {loading ? (
          <ActivityIndicator color='#0f172a' />
        ) : (
          <Text className={`text-center text-base font-bold ${canSubmit ? 'text-slate-900' : 'text-slate-500'}`}>
            Log in
          </Text>
        )}
      </Pressable>

      <Text className='mt-6 text-center text-slate-400'>
        New here?{' '}
        <Link href='/register' replace className='font-semibold text-amber-400'>
          Create an account
        </Link>
      </Text>
    </View>
  )
}

export default LoginScreen
