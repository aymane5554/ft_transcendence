import { UnauthorizedException, InternalServerErrorException, CanActivate, ExecutionContext, Injectable, HttpException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { PrismaService } from '../prisma/prisma.service'
import { RedisService } from '../redis/redis.service';
import { PayloadInterface } from '../interfaces/interfaces';

@Injectable()
export class JWTGuard implements CanActivate {
    constructor ( private jwt: JwtService, private prisma:PrismaService, private redis: RedisService ) {}

    async canActivate(context: ExecutionContext) {
		try {
			const request = context.switchToHttp().getRequest()
			const access_token: string = request.cookies.access_token
			if (!access_token)
				throw new UnauthorizedException('Invalid or expired session')
			let payload: PayloadInterface
			try {
				payload = await this.jwt.verifyAsync(access_token)
			} catch {
				throw new UnauthorizedException('Invalid or expired session')
			}
			if (payload.purpose !== 'access')
				throw new UnauthorizedException('Invalid or expired session')
			request['user'] = payload
			let isBlacklisted = false
			let isRoleChanged = false
			try {
				isBlacklisted = (await this.redis.exists(`blacklist:${access_token}`)) === 1
				const changeDate = await this.redis.get(`change_role:${payload.user_id}`)
				if (changeDate) {
					const changeDateSec = Math.floor(new Date(changeDate).getTime() / 1000)
					if (changeDateSec > payload.iat)
						isRoleChanged = true
				}
			} catch(redisError) {
				isBlacklisted = !!(await this.prisma.blacklisted_tokens.findUnique({ where: { token: access_token } }))
                const user = await this.prisma.users.findUnique({
                    where: { user_id: payload.user_id },
                    select: { change_role: true }
                });
                const changeDate = user?.change_role ?? null
				if (changeDate) {
					const changeDateSec = Math.floor(changeDate.getTime() / 1000)
					if (changeDateSec > payload.iat)
						isRoleChanged = true
				}
			}
            if (isBlacklisted)
				throw new UnauthorizedException('Invalid or expired session')
			if (isRoleChanged) {
				await this.prisma.blacklisted_tokens.create({
					data: {
						token: access_token,
						expires_at: new Date(payload.exp * 1000)
					}
				})
				await this.redis.blacklist(access_token, payload.exp)
				throw new UnauthorizedException('Invalid or expired session')
			}
			return true
		} catch (error) {
			console.log('[JWT GUARD ERROR]: ', error)
			if (error instanceof HttpException)
				throw error
			throw new InternalServerErrorException('Something went wrong, try again later')
		}
	}
}
