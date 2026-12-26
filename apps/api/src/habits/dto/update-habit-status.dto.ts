import { IsIn } from 'class-validator';
import { HabitStatus } from '../../generated/prisma/client.js';

const FINAL_STATUSES = [HabitStatus.completed, HabitStatus.rejected] as const;

export class UpdateHabitStatusDto {
  @IsIn(FINAL_STATUSES)
  status: (typeof FINAL_STATUSES)[number];
}
