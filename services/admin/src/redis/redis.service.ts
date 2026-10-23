import { Injectable, InternalServerErrorException, OnModuleInit } from '@nestjs/common';
import { Redis } from 'ioredis'
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RedisService extends Redis implements OnModuleInit {
    constructor( private prisma: PrismaService ) {
        super({
            host: process.env.REDIS_HOST || 'redis',
            port: Number(process.env.REDIS_PORT) || 6379
        })
    }

    async setBlacklistedToken() {
        try {
            const tokens = await this.prisma.blacklisted_tokens.findMany ({
                where: { expires_at: { gt: new Date() }},
                select: { token: true, expires_at: true }
            })
            if (tokens.length === 0)
                return
            for (const token of tokens) {
                const expireTime = Math.floor(new Date(token.expires_at).getTime() / 1000)
                await this.set(`blacklist:${token.token}`, 1, 'EXAT', expireTime)
            }
        } catch(error) {
            console.log('[COPY TOKENS TO REDIS ERROR]:', error)
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async onModuleInit() {
        await this.setBlacklistedToken()
    }
}
