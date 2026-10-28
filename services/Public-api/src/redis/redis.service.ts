import { Injectable } from "@nestjs/common";
import redis from "ioredis";
import { PrismaService } from "src/prisma/prisma.service";


@Injectable()
export class RedisService extends redis
{
    constructor(private prisma: PrismaService) {
        super({
            host: process.env.REDIS_HOST || 'redis',
            port: Number(process.env.REDIS_PORT) || 6379,
            enableOfflineQueue: false,
        })
        this.on('error', (err) => console.error('[Redis error]:', err.message));

        this.on('connect', async () => {
            try{
                const tokens = await this.prisma.publicapi_clients.findMany();

                tokens.forEach(async (token) => { 
                    const check = await this.exists(`${token.token}`) !== 1;
                    if (check)
                    {
                        await this.set(`${token.token}`, 1);
                    }
                })
            }catch (err: any)
            {
                console.error("[tokens load failed]:", err.message);
            }
        });

        this.on('reconnect', async () => {
            try{
                const tokens = await this.prisma.publicapi_clients.findMany();

                tokens.forEach(async (token) => { 
                    const check = await this.exists(`${token.token}`) !== 1;
                    if (check)
                    {
                        await this.set(`${token.token}`, 1);
                    }
                })
            }catch (err: any)
            {
                console.error("[tokens load failed]:", err.message);
            }
        })
    }
   
}