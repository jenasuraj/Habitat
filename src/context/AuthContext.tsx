import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { api, ApiError, setApiToken } from '@/lib/api';
import { getToken, removeToken, saveToken } from '@/lib/tokenStorage';

export interface User {
  id: string;
  name: string;
  email: string;
}

interface Session {
  token: string | null;
  user: User | null;
}

interface AuthContextType extends Session {
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

// Read the saved token and ask the API whether it's still valid.
async function checkSession(): Promise<Session> {
  const token = await getToken();
  if (!token) return { token: null, user: null };

  setApiToken(token);
  try {
    return { token, user: await api<User>('/auth/me') };
  } catch (error) {
    // The API rejected the token: forget it, which sends the user to login.
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      await removeToken();
      setApiToken(null);
      return { token: null, user: null };
    }
    // Offline or server down: keep the token so the app still opens.
    return { token, user: null };
  }
}



export function AuthProvider({ children }: { children: ReactNode }) {

  const [session, setSession] = useState<Session>({ token: null, user: null });
  const [isLoading, setIsLoading] = useState(true);

  // Validate once when the app starts...
  useEffect(() => {
    checkSession()
      .then(setSession)
      .finally(() => setIsLoading(false));
  }, []);

  // ...and again whenever the app comes back to the foreground.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') checkSession().then(setSession);
    });
    return () => subscription.remove();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { token } = await api<{ token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    await saveToken(token);
    setApiToken(token);
    setSession({ token, user: await api<User>('/auth/me') });
  };

  const signOut = async () => {
    await removeToken();
    setApiToken(null);
    setSession({ token: null, user: null });
  };

  return (
    <AuthContext.Provider value={{ ...session, isLoading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
