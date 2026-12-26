import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

export interface AuthUser {
  id: string;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user: AuthUser;
}

/**
 * Verifies "Authorization: Bearer <token>" and attaches the signed-in user to `req.user`.
 * Routes read the user from there, never from the body, which the client controls.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) throw new UnauthorizedException('Missing token');
    const payload = await this.jwt
      .verifyAsync<{ sub: string; email: string }>(token)
      .catch(() => null);
    if (!payload) throw new UnauthorizedException('Invalid or expired token');
    request.user = { id: payload.sub, email: payload.email };
    return true;
  }
}
