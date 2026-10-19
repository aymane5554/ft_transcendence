import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { PrismaService } from '../prisma/prisma.service'
import { RedisService } from '../redis/redis.service';
import { WsException } from '@nestjs/websockets';

@Injectable()
export class WebsocketGuard implements CanActivate {
    constructor ( private jwt: JwtService, private prisma:PrismaService, private redis: RedisService ) {}

    async canActivate (context: ExecutionContext) {
        try {
            const client = context.switchToWs().getClient()
            console.log(client)
            const accessToken: string | null = client.handshake.headers.cookie.substring(13)
            console.log('===========================================================================')
            console.log('===========================================================================')
            console.log(accessToken)
            if (!accessToken)
                throw new WsException('invalid or expired session')
            let payload: any
            try {
                payload = await this.jwt.verifyAsync(accessToken)
            } catch {
                throw new WsException('invalid or expired session')
            }
            if (payload.role !== 'admin' && payload.role !== 'superadmin')
                throw new WsException('invalid or expired session')
			let isBlacklisted = false
			try {
				const result = await this.redis.exists(`blacklist:${accessToken}`)
				if (result === 1)
					isBlacklisted = true
			} catch(redisError) {
				console.log('[REDIS ERROR]:', redisError)
				const blacklisted_token = await this.prisma.blacklisted_tokens.findUnique({ where: { token: accessToken } })
				if (blacklisted_token)
					isBlacklisted = true
			}
            if (isBlacklisted)
				throw new WsException('invalid or expired session')
            return true
        } catch(error) {
            if (error instanceof WsException)
                throw error
            throw new WsException('Something went wrong')
        }
    }
}