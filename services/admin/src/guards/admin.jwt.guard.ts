import { UnauthorizedException, InternalServerErrorException, CanActivate, ExecutionContext, Injectable, HttpException, ForbiddenException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { PrismaService } from '../prisma/prisma.service'
import { RedisService } from '../redis/redis.service';
import { PayloadInterface } from '../interfaces/interfaces';

@Injectable()
export class AdminJWTGuard implements CanActivate {
    constructor ( private jwt: JwtService, private prisma:PrismaService, private redis: RedisService ) {}

    async canActivate(context: ExecutionContext) {
        try {
            const request = context.switchToHttp().getRequest()
            const accessToken: string | null = request.cookies.access_token;
            if (!accessToken)
                throw new UnauthorizedException('Invalid or expired session')
            let payload: PayloadInterface
            try {
                payload = await this.jwt.verifyAsync(accessToken)
            } catch {
                throw new UnauthorizedException('Invalid or expired session')
            }
            if (payload.role !== 'admin' && payload.role !== 'superadmin')
                throw new ForbiddenException('You are unauthorized for this page')
			if (payload.purpose !== 'access')
				throw new UnauthorizedException('Invalid or expired session')
            request['user'] = payload
			let isBlacklisted = false
			try {
				isBlacklisted = (await this.redis.exists(`blacklist:${accessToken}`)) === 1
			} catch(redisError) {
				isBlacklisted = !!(await this.prisma.blacklisted_tokens.findUnique({ where: { token: accessToken } }))
			}
            if (isBlacklisted)
				throw new UnauthorizedException('Invalid or expired session')
			return true
        } catch (error) {
            console.log('[JWT GUARD ERROR]: ', error)
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }
}
