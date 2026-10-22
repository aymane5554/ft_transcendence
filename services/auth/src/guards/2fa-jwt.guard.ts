import { UnauthorizedException, InternalServerErrorException, CanActivate, ExecutionContext, Injectable, HttpException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { PrismaService } from '../prisma/prisma.service'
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
			let payload: any
			try {
				payload = await this.jwt.verifyAsync(token_2fa)
			} catch {
				throw new UnauthorizedException('invalid or expired session')
			}
			if (payload.purpose !== '2fa')
				throw new UnauthorizedException('invalid or expired session')
			request['user'] = payload
			let isBlacklisted = false
			try {
				isBlacklisted = (await this.redis.exists(`blacklist:${token_2fa}`)) === 1
			} catch(redisError) {
				console.log('[REDIS ERROR]:', redisError)
				isBlacklisted = !!(await this.prisma.blacklisted_tokens.findUnique({ where: { token: token_2fa } }))
			}
            if (isBlacklisted)
				throw new UnauthorizedException('invalid or expired session')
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
