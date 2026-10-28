import { Injectable } from "@nestjs/common";
import redis from "ioredis";


@Injectable()
export class RedisService extends redis
{
    constructor() {
        super({
            host: process.env.REDIS_HOST || 'redis',
            port: Number(process.env.REDIS_PORT) || 6379,
            enableOfflineQueue: false,
        })
        this.on('error', (err) => console.error('[Redis error]:', err.message));
    }
   
}