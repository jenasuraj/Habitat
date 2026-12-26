import { IsIn, IsOptional } from 'class-validator';
import { HabitStatus } from '../../generated/prisma/client.js';
import { CreateHabitDto } from './create-habit.dto.js';

// Editing may set any status, including back to pending, unlike the status endpoint.
export class UpdateHabitDto extends CreateHabitDto {
  @IsOptional()
  @IsIn(Object.values(HabitStatus))
  status?: HabitStatus;
}
