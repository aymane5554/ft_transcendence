import { UnauthorizedException, CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { readFileSync } from 'fs'
import { PrismaService } from '../../prisma/prisma.service'
import { blacklisted_tokens } from '@prisma/client'

@Injectable()
export class OnbroadingJWTGuard implements CanActivate {
	constructor ( private jwt: JwtService, private prisma:PrismaService ) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const request = context.switchToHttp().getRequest()
		const onbroading_token: string | null = request.cookies.onbroading_token;
		if (!onbroading_token)
			throw new UnauthorizedException('invalid token')
		const blacklisted_token: blacklisted_tokens | null = await this.prisma.blacklisted_tokens.findUnique({ where: {token: onbroading_token} })
		if (blacklisted_token)
			throw new UnauthorizedException('invalid token')
		try {
			const public_key: string = readFileSync(__dirname + '/../../../keys/public.key', 'utf-8')
			await this.jwt.verifyAsync(onbroading_token, { publicKey: public_key, algorithms: ['RS256'] })
			return true
		} catch (error) {
			console.log(error)
			throw new UnauthorizedException('invalid token')
		}
	}

}
