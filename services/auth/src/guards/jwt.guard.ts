import { UnauthorizedException, InternalServerErrorException, CanActivate, ExecutionContext, Injectable, HttpException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { readFileSync } from 'fs'
import { PrismaService } from '../prisma/prisma.service'
import * as path from 'path';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class JWTGuard implements CanActivate {
    constructor ( private jwt: JwtService, private prisma:PrismaService, private redis: RedisService ) {}

    async canActivate(context: ExecutionContext) {
		try {
			const request = context.switchToHttp().getRequest()
			const access_token: string | null = request.cookies.access_token
			if (!access_token)
				throw new UnauthorizedException('invalid or expired session')
			let payload: any
			try {
				payload = await this.jwt.verifyAsync(access_token)
			} catch {
				throw new UnauthorizedException('invalid or expired session')
			}
			if (payload.purpose !== 'access')
				throw new UnauthorizedException('invalid or expired session')
			request['user'] = payload
			let isBlacklisted = false
			try {
				isBlacklisted = (await this.redis.exists(`blacklist:${access_token}`)) === 1
			} catch(redisError) {
				console.log('[REDIS ERROR]:', redisError)
				isBlacklisted = !!(await this.prisma.blacklisted_tokens.findUnique({ where: { token: access_token } }))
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
