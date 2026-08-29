import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService, TokenExpiredError } from "@nestjs/jwt";
import { PrismaService } from "./prisma/prisma.service";
import { is_public } from "./public.decorator";
import { Reflector } from "@nestjs/core";

@Injectable()
export class authGuard implements CanActivate
{
    constructor(private jwt: JwtService, private prisma: PrismaService, private reflector: Reflector) {}

    async canActivate(context: ExecutionContext): Promise<boolean>
    {
           const isPublic = this.reflector.getAllAndOverride<boolean>(is_public, [ context.getHandler(), context.getClass()]);
        if (is_public)
            return true;
        const token = context.switchToHttp().getRequest().cookies['access_token'];

        if (!token)
            throw new UnauthorizedException();

        try
        {
            const payload = await this.jwt.verifyAsync(token);

            const checkblacklist = await this.prisma.blacklisted_tokens.findUnique({
                where: {token : token}
            });
            if (checkblacklist)
                throw new UnauthorizedException('Token revoked');


            if (payload.role != 'pharmacy')
                throw new ForbiddenException('Pharmacy access only');

            context.switchToHttp().getRequest().user = payload;

            return true;
        } catch(err : any)
        {
            console.error('JWT verification failed:', err.message);
            if (err instanceof TokenExpiredError)
            {
                throw new UnauthorizedException('Token expired, please log in again');
            }
            throw new UnauthorizedException('Invalid or expired token');
        }
    }
}