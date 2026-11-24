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
        try {
            const tokens = await this.prisma.blacklisted_tokens.findMany({
                where: { expires_at: { gt: new Date() } }
            })
            for (const token of tokens) {
                await this.set(`blacklist:${token.token}`, 1, 'EXAT', Math.floor(token.expires_at.getTime() / 1000))
            }
            const oneDayInMs = 24 * 60 * 60 * 1000
            const oneDayAgo = new Date(Date.now() - oneDayInMs)
            const changed_roles = await this.prisma.users.findMany({
                where: {
                    change_role: { gt: oneDayAgo }
                },
                select: {
                    user_id: true,
                    change_role: true,
                }
            })
            for (const changed_role of changed_roles) {
                const remainingSeconds = Math.ceil((changed_role.change_role!.getTime() + oneDayInMs - Date.now()) / 1000)
                if (remainingSeconds > 0) {
                    await this.set(`change_role:${changed_role.user_id}`, changed_role.change_role!.toISOString(), 'EX', remainingSeconds)
                }
            }
        } catch (error) {
            console.log('[REDIS COPY FROM DB ERROR]:', error)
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
