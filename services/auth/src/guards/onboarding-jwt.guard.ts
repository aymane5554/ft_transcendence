import { UnauthorizedException, InternalServerErrorException, CanActivate, ExecutionContext, Injectable, HttpException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { PrismaService } from '../prisma/prisma.service'
import { RedisService } from '../redis/redis.service';
import { OnboardingPayloadInterface } from '../interfaces/interfaces';

@Injectable()
export class OnboardingJWTGuard implements CanActivate {
    constructor ( private jwt: JwtService, private prisma:PrismaService, private redis: RedisService ) {}

	async canActivate(context: ExecutionContext) {
		try {
			const request = context.switchToHttp().getRequest()
			const onboarding_token: string | null = request.cookies.onboarding_token;
			if (!onboarding_token)
				throw new UnauthorizedException('Invalid or expired session')
			let payload: OnboardingPayloadInterface
			try {
				payload = await this.jwt.verifyAsync(onboarding_token)
			} catch {
				throw new UnauthorizedException('Invalid or expired session')
			}
			if (payload.purpose !== 'onboarding')
				throw new UnauthorizedException('Invalid or expired session')
			request['user'] = payload
			let isBlacklisted = false
			try {
				isBlacklisted = (await this.redis.exists(`blacklist:${onboarding_token}`)) === 1
			} catch(redisError) {
				isBlacklisted = !!(await this.prisma.blacklisted_tokens.findUnique({ where: { token: onboarding_token } }))
			}
            if (isBlacklisted)
				throw new UnauthorizedException('Invalid or expired session')
			return true
		} catch (error) {
			console.log('[ONBOARDING GUARD ERROR]: ', error)
			if (error instanceof HttpException)
				throw error
			throw new InternalServerErrorException('Something went wrong, try again later')
		}
	}
}
