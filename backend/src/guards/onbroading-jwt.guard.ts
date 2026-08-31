import { UnauthorizedException, InternalServerErrorException, CanActivate, ExecutionContext, Injectable, HttpException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { readFileSync } from 'fs'
import { PrismaService } from '../prisma/prisma.service'
import { blacklisted_tokens, users } from '@prisma/client'
import * as path from 'path';

@Injectable()
export class OnbroadingJWTGuard implements CanActivate {
	constructor ( private jwt: JwtService, private prisma:PrismaService ) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		try {
			const request = context.switchToHttp().getRequest()
			const onbroading_token: string | null = request.cookies.onbroading_token;
			if (!onbroading_token)
				throw new UnauthorizedException('invalid or expired session')
			const blacklisted_token: blacklisted_tokens | null = await this.prisma.blacklisted_tokens.findUnique({ where: {token: onbroading_token} })
			if (blacklisted_token)
				throw new UnauthorizedException('invalid or expired session')
			const public_key: string = readFileSync(path.join(process.cwd(), '../keys/public-key.pem'), 'utf-8')
			const payload = await this.jwt.verifyAsync(onbroading_token, { publicKey: public_key, algorithms: ['RS256'] })
			const user: users | null = await this.prisma.users.findUnique({ where: {user_id: payload.user_id} })
			if (!user) {
				await this.prisma.blacklisted_tokens.create({     
					data: {
						token: onbroading_token,
						expires_at: new Date(payload.exp * 1000) 
					}
				})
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
