import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';

const SALT_ROUNDS = 10;

// Fields safe to send to the app. The password hash never leaves the server.
const publicUser = { id: true, email: true, name: true, createdAt: true } as const;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(email: string, password: string, name: string) {
    email = email?.trim().toLowerCase();
    name = name?.trim();
    if (!email || !name || !password) {
      throw new BadRequestException('email, password and name are required');
    }
    if (password.length < 6) {
      throw new BadRequestException('Password must be at least 6 characters');
    }

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const user = await this.prisma.user.create({
      data: { email, name, password: await bcrypt.hash(password, SALT_ROUNDS) },
      select: publicUser,
    });

    return { token: await this.signToken(user.id, user.email), user };
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: email?.trim().toLowerCase() ?? '' },
    });

    // Same message for "no such user" and "wrong password", so the API
    // doesn't reveal which emails are registered.
    if (!user || !password || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return { token: await this.signToken(user.id, user.email) };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: publicUser });
    // The token can be valid while the user was deleted since.
    if (!user) throw new UnauthorizedException('User no longer exists');
    return user;
  }

  private signToken(userId: string, email: string) {
    return this.jwtService.signAsync({ sub: userId, email });
  }
}
