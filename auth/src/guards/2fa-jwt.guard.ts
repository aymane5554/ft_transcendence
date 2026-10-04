import { UnauthorizedException, InternalServerErrorException, CanActivate, ExecutionContext, Injectable, HttpException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { readFileSync } from 'fs'
import { PrismaService } from '../prisma/prisma.service'
import * as path from 'path';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class JWT2faGuard implements CanActivate {
    constructor ( private jwt: JwtService, private prisma:PrismaService, private redis: RedisService ) {}

	async canActivate(context: ExecutionContext) {
		try {
			const request = context.switchToHttp().getRequest()
			const token_2fa: string | null = request.cookies.token_2fa;
			if (!token_2fa)
				throw new UnauthorizedException('invalid or expired session, try to login again')
			try {
				request['user'] = await this.jwt.verifyAsync(token_2fa)
			} catch {
				throw new UnauthorizedException('invalid or expired session')
			}
			let isBlacklisted = false
			try {
				const result = await this.redis.exists(`blacklist:${token_2fa}`)
				if (result === 1)
					isBlacklisted = true
			} catch(redisError) {
				console.log('[REDIS ERROR]:', redisError)
				const blacklisted_token = await this.prisma.blacklisted_tokens.findUnique({ where: { token: token_2fa } })
				if (blacklisted_token)
					isBlacklisted = true
			}
			if (isBlacklisted)
				throw new UnauthorizedException('invalid or expired session, try to login again')
			return true
		} catch (error) {
			console.log('[ONBROADING GUARD ERROR]: ', error)
			if (error instanceof Error) {
				if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError')
					throw new UnauthorizedException('invalid or expired session, try to login again')
			}
			if (error instanceof HttpException)
				throw error
			throw new InternalServerErrorException('something went wrong, try again later')
		}
	}
}
