import { Injectable, OnModuleInit } from '@nestjs/common'
import { Redis } from 'ioredis'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class RedisService extends Redis implements OnModuleInit {
    constructor( private prisma: PrismaService ) {
        super({
            host: process.env.REDIS_HOST || 'redis',
            port: Number(process.env.REDIS_PORT) || 6379,
            enableOfflineQueue: false
        })
    }

    onModuleInit() {
        this.on('ready', this.copyFromDB)
        this.on('error', (error) => { console.log("[REDIS ERROR]:", error) })
        if (this.status === 'ready')
            this.copyFromDB()
    }

    async copyFromDB() {
        const tokens = await this.prisma.blacklisted_tokens.findMany({
            where: { expires_at: { gt: new Date() } }
        })
        if (!tokens.length)
            return
        for (const token of tokens) {
            this.set(`blacklist:${token.token}`, 1, 'EXAT', Math.floor(token.expires_at.getTime() / 1000))
        }
    }

    async blacklist(token: string, exp: number) {
        try {
            await this.set(`blacklist:${token}`, 1, 'EXAT', exp)
        } catch(error) {
            console.log('[REDIS BLACKLIST TOKEN ERROR]:', error)
        }
    }
}
