import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { AuthGuard, type AuthUser } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { CurrentUser } from './current-user.decorator.js';

interface RegisterBody {
  email: string;
  password: string;
  name: string;
}

interface LoginBody {
  email: string;
  password: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // POST /auth/register → 201 { token, user }
  @Post('register')
  register(@Body() body: RegisterBody) {
    return this.authService.register(body.email, body.password, body.name);
  }

  // POST /auth/login → 200 { token }
  @Post('login')
  @HttpCode(200)
  login(@Body() body: LoginBody) {
    return this.authService.login(body.email, body.password);
  }

  // GET /auth/me with "Authorization: Bearer <token>" → 200 user, or 401.
  // This is how the app validates its saved token.
  @Get('me')
  @UseGuards(AuthGuard)
  me(@CurrentUser() user: AuthUser) {
    return this.authService.me(user.id);
  }
}
