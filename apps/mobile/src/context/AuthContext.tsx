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
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  revalidate: () => Promise<void>;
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

  // Keep the old object when nothing changed, so screens don't re-render.
  const updateSession = (next: Session) =>
    setSession((prev) =>
      prev.token === next.token && prev.user?.id === next.user?.id ? prev : next
    );

  const revalidate = () => checkSession().then(updateSession);

  // Validate once when the app starts...
  useEffect(() => {
    checkSession()
      .then(setSession)
      .finally(() => setIsLoading(false));
  }, []);

  // ...and again whenever the app comes back to the foreground.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') checkSession().then(updateSession);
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

  // Register returns a token too, so the user is logged in right away.
  const signUp = async (name: string, email: string, password: string) => {
    const { token, user } = await api<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    await saveToken(token);
    setApiToken(token);
    setSession({ token, user });
  };

  const signOut = async () => {
    await removeToken();
    setApiToken(null);
    setSession({ token: null, user: null });
  };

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