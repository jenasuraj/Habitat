import { createContext, useContext, useState, type ReactNode } from 'react';

export interface Todo {
  id: number;
  name: string;
  description: string;
  dueDate: string; // ISO string
  status: 'pending' | 'completed';
}

export type TodoInput = Pick<Todo, 'name' | 'description' | 'dueDate'>;

interface SettingsContextType {
  todos: Todo[];
  addTodo: (input: TodoInput) => void;
  updateTodo: (id: number, input: TodoInput) => void;
  completeTodo: (id: number) => void;
  deleteTodo: (id: number) => void;
}

const SettingsContext = createContext<SettingsContextType | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [todos, setTodos] = useState<Todo[]>([]);

  const addTodo = (input: TodoInput) => {
    setTodos((prev) => {
      // New todos go on top, so the top one always has the highest id.
      const id = prev.length === 0 ? 1 : prev[0].id + 1;
      return [{ ...input, id, status: 'pending' }, ...prev];
    });
  };

  const updateTodo = (id: number, input: TodoInput) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, ...input } : t)));
  };

  const completeTodo = (id: number) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, status: 'completed' } : t)));
  };

  const deleteTodo = (id: number) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <SettingsContext.Provider value={{ todos, addTodo, updateTodo, completeTodo, deleteTodo }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used inside SettingsProvider');
  return context;
}
