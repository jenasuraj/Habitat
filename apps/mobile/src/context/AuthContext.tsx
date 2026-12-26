import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { api, getStatus, setApiToken } from '@/lib/api';
import { clearHabitReminders } from '@/lib/notifications';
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
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  revalidate: () => Promise<void>;
}

const SIGNED_OUT: Session = { token: null, user: null };

const AuthContext = createContext<AuthContextType | null>(null);

// Reads the saved token and asks the API whether it's still valid
const checkSession = async (): Promise<Session> => {
  const token = await getToken();
  if (!token) return SIGNED_OUT;
  setApiToken(token);
  try {
    const { data } = await api.get<User>('/auth/me');
    return { token, user: data };
  } catch (error) {
    const status = getStatus(error);
    // Offline or server down: keep the token so the app still opens
    if (status !== 401 && status !== 403) return { token, user: null };
    await removeToken();
    setApiToken(null);
    return SIGNED_OUT;
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(SIGNED_OUT);
  const [isLoading, setIsLoading] = useState(true);
  // Keep the old object when nothing changed, so screens don't re-render
  const updateSession = (next: Session) =>
    setSession((prev) => (prev.token === next.token && prev.user?.id === next.user?.id ? prev : next));
  const revalidate = () => checkSession().then(updateSession);
  const startSession = async (token: string, user: User) => {
    await saveToken(token);
    setApiToken(token);
    setSession({ token, user });
  };
  const signIn = async (email: string, password: string) => {
    const { data } = await api.post<{ token: string }>('/auth/login', { email, password });
    setApiToken(data.token);
    const { data: user } = await api.get<User>('/auth/me');
    await startSession(data.token, user);
  };
  // Register returns a token too, so the user is logged in right away
  const signUp = async (name: string, email: string, password: string) => {
    const { data } = await api.post<{ token: string; user: User }>('/auth/register', {
      name,
      email,
      password,
    });
    await startSession(data.token, data.user);
  };
  const signOut = async () => {
    // The next account on this phone must not get this user's reminders
    await clearHabitReminders().catch(() => null);
    await removeToken();
    setApiToken(null);
    setSession(SIGNED_OUT);
  };
  useEffect(() => {
    checkSession()
      .then(setSession)
      .finally(() => setIsLoading(false));
  }, []);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void checkSession().then(updateSession);
    });
    return () => subscription.remove();
  }, []);

  return (
    <AuthContext.Provider value={{ ...session, isLoading, signIn, signUp, signOut, revalidate }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
