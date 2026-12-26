import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { api } from '@/lib/api';

export type HabitStatus = 'pending' | 'completed' | 'rejected';

export type FinalStatus = Exclude<HabitStatus, 'pending'>;

export interface Habit {
  id: string;
  name: string;
  description: string;
  dueDate: string;
  status: HabitStatus;
  createdAt: string;
  updatedAt: string;
}

export interface HabitInput {
  name: string;
  description: string;
  dueDate: string;
  status?: HabitStatus;
}

interface HabitsContextType {
  habits: Habit[];
  loading: boolean;
  loadHabits: () => Promise<void>;
  createHabit: (input: HabitInput) => Promise<void>;
  updateHabit: (id: string, input: HabitInput) => Promise<void>;
  setHabitStatus: (id: string, status: FinalStatus) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
}

const HabitsContext = createContext<HabitsContextType | null>(null);

const replaceHabit = (habits: Habit[], habit: Habit) =>
  habits.map((h) => (h.id === habit.id ? habit : h));

export function HabitsProvider({ children }: { children: ReactNode }) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(false);
  const loadHabits = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get<Habit[]>('/habits');
      setHabits(data);
    } finally {
      setLoading(false);
    }
  }, []);
  const createHabit = async (input: HabitInput) => {
    const { data } = await api.post<{ message: string; habit: Habit }>('/habits', input);
    setHabits((prev) => [data.habit, ...prev]);
  };
  const updateHabit = async (id: string, input: HabitInput) => {
    const { data } = await api.put<Habit>(`/habits/${id}`, input);
    setHabits((prev) => replaceHabit(prev, data));
  };
  const setHabitStatus = async (id: string, status: FinalStatus) => {
    const { data } = await api.patch<Habit>(`/habits/${id}/status`, { status });
    setHabits((prev) => replaceHabit(prev, data));
  };
  const deleteHabit = async (id: string) => {
    await api.delete(`/habits/${id}`);
    setHabits((prev) => prev.filter((h) => h.id !== id));
  };

  return (
    <HabitsContext.Provider
      value={{ habits, loading, loadHabits, createHabit, updateHabit, setHabitStatus, deleteHabit }}>
      {children}
    </HabitsContext.Provider>
  );
}

export function useHabits() {
  const context = useContext(HabitsContext);
  if (!context) throw new Error('useHabits must be used inside HabitsProvider');
  return context;
}
