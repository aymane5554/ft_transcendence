import { UnauthorizedException, InternalServerErrorException, CanActivate, ExecutionContext, Injectable, HttpException, ForbiddenException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { readFileSync } from 'fs'
import { PrismaService } from '../prisma/prisma.service'
import * as path from 'path';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class AdminJWTGuard implements CanActivate {
    constructor ( private jwt: JwtService, private prisma:PrismaService, private redis: RedisService ) {}

    async canActivate(context: ExecutionContext) {
        try {
            const request = context.switchToHttp().getRequest()
            const accessToken: string | null = request.cookies.access_token;
            if (!accessToken)
                throw new UnauthorizedException('invalid or expired session')
            const payload = await this.jwt.verifyAsync(accessToken)
            if (payload.role !== 'admin' && payload.role !== 'superadmin')
                throw new ForbiddenException('you are unauthorized for this page')
            request['user'] = payload
			let isBlacklisted = false
			try {
				const result = await this.redis.exists(`blacklist:${accessToken}`)
				if (result === 1)
					isBlacklisted = true
			} catch(redisError) {
				console.log('[REDIS ERROR]:', redisError)
				const blacklisted_token = await this.prisma.blacklisted_tokens.findUnique({ where: { token: accessToken } })
				if (blacklisted_token)
					isBlacklisted = true
			}
            if (isBlacklisted)
				throw new UnauthorizedException('invalid or expired session')
            return true
        } catch (error) {
            console.log('[JWT GUARD ERROR]: ', error)
            if (error instanceof Error) {
                if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError')
                    throw new UnauthorizedException('invalid or expired session')
            }
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }
}
