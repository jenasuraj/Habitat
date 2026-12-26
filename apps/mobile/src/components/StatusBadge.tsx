import { Text } from 'react-native';
import type { HabitStatus } from '@/context/HabitsContext';

export const STATUS_STYLES: Record<HabitStatus, { chip: string; text: string }> = {
  pending: { chip: 'bg-amber-400/15 border-amber-400/40', text: 'text-amber-400' },
  completed: { chip: 'bg-emerald-500/15 border-emerald-500/40', text: 'text-emerald-400' },
  rejected: { chip: 'bg-rose-500/15 border-rose-500/40', text: 'text-rose-400' },
};

interface StatusBadgeProps {
  status: HabitStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const { chip, text } = STATUS_STYLES[status];

  return (
    <Text className={`rounded-full border px-3 py-1 text-xs font-bold capitalize ${chip} ${text}`}>
      {status}
    </Text>
  );
}
