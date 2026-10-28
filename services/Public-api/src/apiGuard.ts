import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { PrismaService } from "./prisma/prisma.service";
import { RedisService } from "./redis/redis.service";


@Injectable()
export class apiGuard implements CanActivate
{
    constructor (private readonly prisma: PrismaService, private readonly redis: RedisService) {}

    async canActivate(context: ExecutionContext): Promise<boolean>
    {
        const api_token = context.switchToHttp().getRequest().headers['token'];

        if (!api_token)
            throw new UnauthorizedException('Please Provide a valid token or contact admin');


        let check = false;
        try
        {
            check = await this.redis.exists(`${api_token}`) === 1;
        } catch(err: any)
        {
            console.log("[redis failed]:", err.message);
            check = !!(await this.prisma.publicapi_clients.findUnique({
                where: { token: api_token }
            }))
        }

        if (!check)
            throw new UnauthorizedException('Please Provide a valid token or contact adminnn');

        return true;
    }
}
