import { UnauthorizedException, InternalServerErrorException, CanActivate, ExecutionContext, Injectable, HttpException, ForbiddenException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { readFileSync } from 'fs'
import { PrismaService } from '../prisma/prisma.service'
import { blacklisted_tokens, users } from '@prisma/client'
import * as path from 'path';

@Injectable()
export class JWTGuard implements CanActivate {
    constructor ( private jwt: JwtService, private prisma:PrismaService ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        try {
            const request = context.switchToHttp().getRequest()
            const access_token: string | null = request.cookies.access_token;
            if (!access_token)
                throw new UnauthorizedException('invalid or expired session')
            const blacklisted_token: blacklisted_tokens | null = await this.prisma.blacklisted_tokens.findUnique({ where: { token: access_token } })
            if (blacklisted_token)
                throw new UnauthorizedException('invalid or expired session')
            const public_key: string = readFileSync(path.join(process.cwd(), '../keys/public-key.pem'), 'utf-8')
            const payload = await this.jwt.verifyAsync(access_token, { publicKey: public_key, algorithms: ['RS256'] })
            const user: users | null = await this.prisma.users.findUnique({ where: { user_id: payload.user_id } })
            if (!user) {
                await this.prisma.blacklisted_tokens.create({     
                    data: {
                        token: access_token,
                        expires_at: new Date(payload.exp * 1000)
                    }
                })
                throw new UnauthorizedException('invalid or expired session')
            }
            if (user.role !== 'admin')
                throw new ForbiddenException('you are unauthorized for this page')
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
