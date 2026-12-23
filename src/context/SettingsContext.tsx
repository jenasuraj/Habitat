import { createContext, useContext, useState, type ReactNode } from 'react';

export type TodoStatus = 'pending' | 'completed';

export interface Todo {
  id: string;
  name: string;
  description: string;
  dueDate: string; // ISO string
  status: TodoStatus;
  createdAt: string;
}

export type TodoInput = Pick<Todo, 'name' | 'description' | 'dueDate'>;

interface SettingsContextType {
  isOpen: boolean;
  toggle: () => void;
  todos: Todo[];
  addTodo: (input: TodoInput) => void;
  updateTodo: (id: string, input: TodoInput) => void;
  toggleStatus: (id: string) => void;
  deleteTodo: (id: string) => void;
  getTodo: (id: string) => Todo | undefined;
}

const SettingsContext = createContext<SettingsContextType | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [todos, setTodos] = useState<Todo[]>([]);

  const toggle = () => setIsOpen((prev) => !prev);

  const addTodo = (input: TodoInput) => {
    const todo: Todo = {
      ...input,
      id: Date.now().toString(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setTodos((prev) => [todo, ...prev]);
  };

  const updateTodo = (id: string, input: TodoInput) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, ...input } : t)));
  };

  const toggleStatus = (id: string) => {
    setTodos((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: t.status === 'pending' ? 'completed' : 'pending' } : t
      )
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const getTodo = (id: string) => todos.find((t) => t.id === id);

  return (
    <SettingsContext.Provider
      value={{ isOpen, toggle, todos, addTodo, updateTodo, toggleStatus, deleteTodo, getTodo }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used inside SettingsProvider');
  return context;
}
