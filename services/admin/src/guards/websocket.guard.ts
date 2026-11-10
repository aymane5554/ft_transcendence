import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { PrismaService } from '../prisma/prisma.service'
import { RedisService } from '../redis/redis.service';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io'
import { parse } from 'cookie'
import { PayloadInterface } from '../interfaces/interfaces';

@Injectable()
export class WebsocketGuard implements CanActivate {
    constructor ( private jwt: JwtService, private prisma:PrismaService, private redis: RedisService ) {}

    async validate(client: Pick<Socket, 'handshake' | 'data'>): Promise<void> {
        const cookies = client.handshake.headers.cookie
        if (!cookies)
            throw new WsException('Invalid or expired session')
        const accessToken = parse(cookies)['access_token']
        if (!accessToken)
            throw new WsException('Invalid or expired session')
        let payload: PayloadInterface
        try {
            payload = await this.jwt.verifyAsync(accessToken)
        } catch {
            throw new WsException('Invalid or expired session')
        }
        if (payload.role !== 'admin' && payload.role !== 'superadmin')
            throw new WsException('Invalid or expired session')
        if (payload.purpose !== 'access')
            throw new WsException('Invalid or expired session')
        let isBlacklisted = false
        try {
            isBlacklisted = (await this.redis.exists(`blacklist:${accessToken}`)) === 1
        } catch {
            isBlacklisted = !!(await this.prisma.blacklisted_tokens.findUnique({ where: { token: accessToken } }))
        }
        if (isBlacklisted)
            throw new WsException('Invalid or expired session')
        client.data.exp = payload.exp
        client.data.user_id = payload.user_id
    }

    async canActivate (context: ExecutionContext) {
        try {
            await this.validate(context.switchToWs().getClient())
            return true
        } catch(error) {
            if (error instanceof WsException)
                throw error
            throw new WsException('Something went wrong, try again later')
        }
    }
}