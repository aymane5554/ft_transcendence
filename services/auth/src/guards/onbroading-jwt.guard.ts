import { UnauthorizedException, InternalServerErrorException, CanActivate, ExecutionContext, Injectable, HttpException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { PrismaService } from '../prisma/prisma.service'
import { RedisService } from '../redis/redis.service';
import { OnboardingPayloadInterface } from '../interfaces/interfaces';

@Injectable()
export class OnbroadingJWTGuard implements CanActivate {
    constructor ( private jwt: JwtService, private prisma:PrismaService, private redis: RedisService ) {}

	async canActivate(context: ExecutionContext) {
		try {
			const request = context.switchToHttp().getRequest()
			const onbroading_token: string | null = request.cookies.onbroading_token;
			if (!onbroading_token)
				throw new UnauthorizedException('Invalid or expired session')
			let payload: OnboardingPayloadInterface
			try {
				payload = await this.jwt.verifyAsync(onbroading_token)
			} catch {
				throw new UnauthorizedException('Invalid or expired session')
			}
			if (payload.purpose !== 'onbroading')
				throw new UnauthorizedException('Invalid or expired session')
			request['user'] = payload
			let isBlacklisted = false
			try {
				isBlacklisted = (await this.redis.exists(`blacklist:${onbroading_token}`)) === 1
			} catch(redisError) {
				isBlacklisted = !!(await this.prisma.blacklisted_tokens.findUnique({ where: { token: onbroading_token } }))
			}
            if (isBlacklisted)
				throw new UnauthorizedException('Invalid or expired session')
			return true
		} catch (error) {
			console.log('[ONBROADING GUARD ERROR]: ', error)
			if (error instanceof HttpException)
				throw error
			throw new InternalServerErrorException('Something went wrong, try again later')
		}
	}
}
