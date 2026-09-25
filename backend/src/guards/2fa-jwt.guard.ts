import { UnauthorizedException, InternalServerErrorException, CanActivate, ExecutionContext, Injectable, HttpException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { readFileSync } from 'fs'
import { PrismaService } from '../prisma/prisma.service'
import { blacklisted_tokens, users } from '@prisma/client'
import * as path from 'path';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class JWT2faGuard implements CanActivate {
	private public_key: string

    constructor ( private jwt: JwtService, private prisma:PrismaService, private redis: RedisService ) {
		this.public_key = readFileSync(path.join(process.cwd(), '../keys/public-key.pem'), 'utf-8')
	}

	async canActivate(context: ExecutionContext) {
		try {
			const request = context.switchToHttp().getRequest()
			const token_2fa: string | null = request.cookies.token_2fa;
			if (!token_2fa)
				throw new UnauthorizedException('invalid or expired session, try to login again')
			request['user'] = await this.jwt.verifyAsync(token_2fa, { publicKey: this.public_key, algorithms: ['RS256'] })
			const result = await this.redis.exists(`blacklist:${token_2fa}`)
			if (result === 1)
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
