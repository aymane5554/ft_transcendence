import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService, TokenExpiredError } from "@nestjs/jwt";
import { PrismaService } from "./prisma/prisma.service";
import type { Request } from "express";
import { RedisService } from "./redis/redis.service";

@Injectable()
export class authGuard implements CanActivate
{
    constructor(private jwt: JwtService, private prisma: PrismaService, private redis: RedisService) {}

    async canActivate(context: ExecutionContext): Promise<boolean>
    {
        const token = context.switchToHttp().getRequest<Request>().cookies['access_token'];
        const url = context.switchToHttp().getRequest<Request>().originalUrl;

        if (url.includes('/dashboard/pharmacies_standard_hours/open_pharmacies_now')
            || url.includes('/dashboard/pharmacies_standard_hours/today_working_hours')
            || url.includes('/dashboard/listed_products/public_Table_Product'))
            return true;

        if (!token)
            throw new UnauthorizedException();

        try
        {
            const payload = await this.jwt.verifyAsync(token);

            let checkblacklist = false;
            try{
                checkblacklist = (await this.redis.exists(`blacklisted:${token}`)) === 1;
            }catch(err: any)
            {
                console.log(err.message);
                checkblacklist = !!(this.prisma.blacklisted_tokens.findUnique({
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