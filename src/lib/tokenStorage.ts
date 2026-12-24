import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

const KEY = 'auth_token'

// Secure Store (Keychain / Keystore) on phones. It doesn't exist on web, so the
// browser falls back to localStorage, which is fine for testing.
export const getToken = async () =>
  Platform.OS === 'web' ? localStorage.getItem(KEY) : SecureStore.getItemAsync(KEY)

export const saveToken = async (token: string) =>
  Platform.OS === 'web' ? localStorage.setItem(KEY, token) : SecureStore.setItemAsync(KEY, token)

export const removeToken = async () =>
  Platform.OS === 'web' ? localStorage.removeItem(KEY) : SecureStore.deleteItemAsync(KEY)
