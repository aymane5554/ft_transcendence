import { Injectable } from '@nestjs/common';
import { Redis } from 'ioredis'

@Injectable()
export class RedisService extends Redis {
    constructor() {
        super({
            host: process.env.REDIS_HOST || 'redis',
            port: Number(process.env.REDIS_PORT) || 6379,
            enableOfflineQueue: false,
        })
    }
}