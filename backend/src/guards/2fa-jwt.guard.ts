import { UnauthorizedException, InternalServerErrorException, CanActivate, ExecutionContext, Injectable, HttpException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { readFileSync } from 'fs'
import { PrismaService } from '../prisma/prisma.service'
import { blacklisted_tokens, users } from '@prisma/client'
import * as path from 'path';

@Injectable()
export class JWT2faGuard implements CanActivate {
	constructor ( private jwt: JwtService, private prisma:PrismaService ) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		try {
			const request = context.switchToHttp().getRequest()
			const token_2fa: string | null = request.cookies.token_2fa;
			if (!token_2fa)
				throw new UnauthorizedException('invalid or expired session, try to login again')
			const blacklisted_token: blacklisted_tokens | null = await this.prisma.blacklisted_tokens.findUnique({ where: {token: token_2fa} })
			if (blacklisted_token)
				throw new UnauthorizedException('invalid or expired session, try to login again')
			const public_key: string = readFileSync(path.join(process.cwd(), '../keys/public-key.pem'), 'utf-8')
			request['user'] = await this.jwt.verifyAsync(token_2fa, { publicKey: public_key, algorithms: ['RS256'] })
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
