import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService, TokenExpiredError } from "@nestjs/jwt";
import { PrismaService } from "./prisma/prisma.service";
import type { Request } from "express";
import { RedisService } from "./redis/redis.service";
import { Reflector } from "@nestjs/core";
import { IS_PUBLIC } from './Decorators/Public.decorator';

@Injectable()
export class authGuard implements CanActivate
{
    constructor(private jwt: JwtService, private prisma: PrismaService, private redis: RedisService, private reflector: Reflector) {}

    async canActivate(context: ExecutionContext): Promise<boolean>
    {
        const token = context.switchToHttp().getRequest<Request>().cookies['access_token'];
        const url = context.switchToHttp().getRequest<Request>().originalUrl;
        const isPublic = this.reflector.get<boolean>('isPublic', context.getHandler());

        if (isPublic)
            return true;

        if (!token)
            throw new UnauthorizedException();

        try
        {
            const payload = await this.jwt.verifyAsync(token);

            let checkblacklist = false;
            try{
                checkblacklist = (await this.redis.exists(`blacklist:${token}`)) === 1;
            }catch(err: any)
            {
                console.log(err.message);
                checkblacklist = !!(await this.prisma.blacklisted_tokens.findUnique({
                    where: { token: token }
                }))
            }

            if (checkblacklist)
                throw new UnauthorizedException('Token revoked');

            if (payload.role != 'pharmacy')
                throw new ForbiddenException('Pharmacy access only');
            const pharmacyData = await this.prisma.pharmacies.findUnique({
                where: {user_id: payload.user_id}
            })
            if (!pharmacyData)
                throw new ForbiddenException('Pharmacy is not created yet');
            if (pharmacyData.status === 'pending')
                throw new ForbiddenException('Your pharmacy approval is awaiting confirmation');
            if (pharmacyData.status === 'rejected')
                throw new ForbiddenException('Unfortunatly your pharmacy has been rejected');
            payload.ph_id = pharmacyData.ph_id;
                

            context.switchToHttp().getRequest().user = payload;

            return true;
        } catch(err : unknown)
        {
            if (err instanceof TokenExpiredError)
            {
                console.error('JWT verification failed:', err.message);
                throw new UnauthorizedException('Token expired, please log in again');
            }
            throw err;
        }
    }
}