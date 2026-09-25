import { UnauthorizedException, InternalServerErrorException, CanActivate, ExecutionContext, Injectable, HttpException, ForbiddenException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { readFileSync } from 'fs'
import { PrismaService } from '../prisma/prisma.service'
import { blacklisted_tokens, users } from '@prisma/client'
import * as path from 'path';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class AdminJWTGuard implements CanActivate {
	private public_key: string

    constructor ( private jwt: JwtService, private prisma:PrismaService, private redis: RedisService ) {
		this.public_key = readFileSync(path.join(process.cwd(), '../keys/public-key.pem'), 'utf-8')
	}

    async canActivate(context: ExecutionContext) {
        try {
            const request = context.switchToHttp().getRequest()
            const accessToken: string | null = request.cookies.access_token;
            if (!accessToken)
                throw new UnauthorizedException('invalid or expired session')
            const payload = await this.jwt.verifyAsync(accessToken, { publicKey: this.public_key, algorithms: ['RS256'] })
            if (payload.role !== 'admin' && payload.role !== 'superadmin')
                throw new ForbiddenException('you are unauthorized for this page')
            request['user'] = payload
			const result = await this.redis.exists(`blacklist:${accessToken}`)
			if (result === 1)
				throw new UnauthorizedException('invalid or expired session')
            const user: users | null = await this.prisma.users.findUnique({ where: { user_id: payload.user_id } })
            if (!user) {
                await this.redis.set(`blacklist:${accessToken}`, 1, 'EX', payload.exp - Math.floor(Date.now() / 1000))
                throw new UnauthorizedException('invalid or expired session')
            }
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
