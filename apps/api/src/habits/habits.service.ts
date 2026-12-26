import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { HabitStatus } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateHabitDto } from './dto/create-habit.dto.js';
import type { UpdateHabitStatusDto } from './dto/update-habit-status.dto.js';
import type { UpdateHabitDto } from './dto/update-habit.dto.js';

const HABIT_NOT_FOUND = 'Habit not found';

const STATUS_LOCKED = 'Status is already set. Edit the habit to change it';

const HABIT_SELECT = {
  id: true,
  name: true,
  description: true,
  dueDate: true,
  status: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class HabitsService {
  constructor(private readonly prisma: PrismaService) {}

  async createHabit(userId: string, { name, description, dueDate }: CreateHabitDto) {
    const habit = await this.prisma.habit.create({
      data: { name, description: description ?? '', dueDate: new Date(dueDate), userId },
      select: HABIT_SELECT,
    });
    return { message: 'Habit created', habit };
  }

  findAll(userId: string) {
    return this.prisma.habit.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: HABIT_SELECT,
    });
  }

  async update(userId: string, id: string, { name, description, dueDate, status }: UpdateHabitDto) {
    await this.findOne(userId, id);
    return this.prisma.habit.update({
      where: { id },
      data: { name, description: description ?? '', dueDate: new Date(dueDate), status },
      select: HABIT_SELECT,
    });
  }

  async updateStatus(userId: string, id: string, { status }: UpdateHabitStatusDto) {
    // The pending check is part of the update itself, so two quick taps can't both change it
    const { count } = await this.prisma.habit.updateMany({
      where: { id, userId, status: HabitStatus.pending },
      data: { status },
    });
    if (count > 0) return this.findOne(userId, id);
    await this.findOne(userId, id);
    throw new ConflictException(STATUS_LOCKED);
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    await this.prisma.habit.delete({ where: { id } });
    return { message: 'Habit deleted' };
  }

  // Scoped to the user, so someone else's habit is reported as not found
  private async findOne(userId: string, id: string) {
    const habit = await this.prisma.habit.findFirst({ where: { id, userId }, select: HABIT_SELECT });
    if (!habit) throw new NotFoundException(HABIT_NOT_FOUND);
    return habit;
  }
}
