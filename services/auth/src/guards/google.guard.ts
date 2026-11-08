import { UnauthorizedException, InternalServerErrorException, CanActivate, ExecutionContext, Injectable, HttpException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { PrismaService } from '../prisma/prisma.service'
import { RedisService } from '../redis/redis.service';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';
import { Request, Response } from 'express';

@Injectable()
export class GoogleGuard extends AuthGuard('google') {
    canActivate(context: ExecutionContext) {
        const request = context.switchToHttp().getRequest<Request>()
        if (request.query?.error === 'access_denied') {
            const response = context.switchToHttp().getResponse<Response>()
            response.redirect(`${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}?error=Google%20auth%20canceled`)
            return false
        }
        return super.canActivate(context)
    }
}