import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService, TokenExpiredError, JsonWebTokenError } from "@nestjs/jwt";
import { PrismaService } from "./prisma/prisma.service";
import type { Request } from "express";
import { RedisService } from "./redis/redis.service";
import { Reflector } from "@nestjs/core";


@Injectable()
export class authGuard implements CanActivate
{
    constructor(private jwt: JwtService, private prisma: PrismaService, private redis: RedisService, private reflector: Reflector) {}

    async addToBlacklist(token: string, payload: { exp: number })
    {
        try {
            await this.prisma.blacklisted_tokens.create({
                data: {
                    token: token,
                    expires_at: new Date(payload.exp * 1000)
                }
            })
        }catch (err: any)
        {
            console.log("[failed to add to blacklist to prisma]:"+ err.message);
        }
        try {
            await this.redis.set(`blacklist:${token}`, 1, 'EX', 60 * 60 * 24)
        } catch (err: any)
        {
            console.log("[failed to add to blacklist to redis]:"+ err.message);
        }
    }

    async canActivate(context: ExecutionContext): Promise<boolean>
    {
        const token = context.switchToHttp().getRequest<Request>().cookies?.['access_token'];
        const isPublic = this.reflector.get<boolean>('isPublic', context.getHandler());

        if (isPublic)
            return true;

        if (!token)
            throw new UnauthorizedException();

        try
        {
            const payload = await this.jwt.verifyAsync(token);

            if (payload.purpose !== 'access')
                throw new UnauthorizedException("Invalid Token");

            let checkblacklist = false;
            let changedat_date: null | Date = null;
            try{
                checkblacklist = (await this.redis.exists(`blacklist:${token}`)) === 1;
                const changedat = await this.redis.get(`change_role:${payload.user_id}`);
                if (changedat !== null)
                    changedat_date = new Date(changedat);
            }catch(err: any)
            {
                console.log(err.message);
                checkblacklist = !!(await this.prisma.blacklisted_tokens.findUnique({
                    where: { token: token }
                }))
                const user = await this.prisma.users.findUnique({
                    where: { user_id: payload.user_id },
                    select: { change_role: true }
                });
                if (!user)
                {
                    void this.addToBlacklist(token, payload);
                    throw new UnauthorizedException('Token revoked');
                }
                changedat_date = user.change_role;
            }

            if (checkblacklist)
                throw new UnauthorizedException('Token revoked');

            if (changedat_date !== null)
            {
                const changed_sec = Math.floor(changedat_date.getTime() / 1000);
                if (changed_sec > payload.iat)
                {
                    void this.addToBlacklist(token, payload);
                    throw new UnauthorizedException('Token revoked');
                }
            }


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
                throw new ForbiddenException('Unfortunately your pharmacy has been rejected');
            payload.ph_id = pharmacyData.ph_id;
                

            context.switchToHttp().getRequest().user = payload;

            return true;
        } catch(err : unknown){
            if (err instanceof TokenExpiredError) {
                throw new UnauthorizedException('Token expired, please log in again');
            }
            if (err instanceof JsonWebTokenError) {
                throw new UnauthorizedException('Invalid token');
            }
            throw err;
        }
    }
}