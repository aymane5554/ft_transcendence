import { UnauthorizedException, CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { readFileSync } from 'fs'
import { PrismaService } from '../../prisma/prisma.service'
import { blacklisted_tokens } from '@prisma/client'

@Injectable()
export class JWTGuard implements CanActivate {
    constructor ( private jwt: JwtService, private prisma:PrismaService ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest()
        const access_token: string | null = request.cookies.access_token;
        if (!access_token)
            throw new UnauthorizedException('invalid token')
        const blacklisted_token: blacklisted_tokens | null = await this.prisma.blacklisted_tokens.findUnique({ where: {token: access_token} })
        if (blacklisted_token)
            throw new UnauthorizedException('invalid token')
        try {
            const public_key: string = readFileSync(__dirname + '/../../../keys/public.key', 'utf-8')
            await this.jwt.verifyAsync(access_token, { publicKey: public_key, algorithms: ['RS256'] })
            
            return true
        } catch (error) {
            console.log(error)
            throw new UnauthorizedException('invalid token')
        }
    }

}
