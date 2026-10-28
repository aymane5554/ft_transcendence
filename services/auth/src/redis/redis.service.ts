import { Injectable, OnModuleInit } from '@nestjs/common'
import { Redis } from 'ioredis'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class RedisService extends Redis implements OnModuleInit {
    constructor( private prisma: PrismaService ) {
        super({
            host: process.env.REDIS_HOST || 'redis',
            port: Number(process.env.REDIS_PORT) || 6379,
            enableOfflineQueue: false,
            maxRetriesPerRequest: 1,
            retryStrategy: (times) => Math.min(times * 200, 3000), // needs to be asked about
        })
    }

    onModuleInit() {
        this.on('ready', this.copyFromDB)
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
            this.set(`blacklist:${token.token}`, 1, 'EXAT', token.expires_at.getTime() / 1000)
        }
    }
}
