import { Injectable, OnModuleInit } from '@nestjs/common';
import { Redis } from 'ioredis'

@Injectable()
export class RedisService extends Redis implements OnModuleInit {
    constructor() {
        super({
            host: process.env.REDIS_HOST || 'redis',
            port: Number(process.env.REDIS_PORT) || 6379,
            enableOfflineQueue: false
        })
    }

    onModuleInit() {
        this.on('error', (error) => { console.log("[REDIS ERROR]:", error) })
    }
}
