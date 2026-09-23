import { UnauthorizedException, InternalServerErrorException, CanActivate, ExecutionContext, Injectable, HttpException, ForbiddenException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { readFileSync } from 'fs'
import { PrismaService } from '../prisma/prisma.service'
import { blacklisted_tokens, users } from '@prisma/client'
import * as path from 'path';

@Injectable()
export class AdminJWTGuard implements CanActivate {
    constructor ( private jwt: JwtService, private prisma:PrismaService ) {}

    async canActivate(context: ExecutionContext) {
        try {
            const request = context.switchToHttp().getRequest()
            const accessToken: string | null = request.cookies.access_token;
            if (!accessToken)
                throw new UnauthorizedException('invalid or expired session')
            const blacklistedToken: blacklisted_tokens | null = await this.prisma.blacklisted_tokens.findUnique({ where: { token: accessToken } })
            if (blacklistedToken)
                throw new UnauthorizedException('invalid or expired session')
            const publicKey: string = readFileSync(path.join(process.cwd(), '../keys/public-key.pem'), 'utf-8')
            const payload = await this.jwt.verifyAsync(accessToken, { publicKey: publicKey, algorithms: ['RS256'] })
            request['user'] = payload
            const user: users | null = await this.prisma.users.findUnique({ where: { user_id: payload.user_id } })
            if (!user) {
                await this.prisma.blacklisted_tokens.create({     
                    data: {
                        token: accessToken,
                        expires_at: new Date(payload.exp * 1000)
                    }
                })
                throw new UnauthorizedException('invalid or expired session')
            }
            if (user.role !== 'admin' && user.role !== 'superadmin')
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
