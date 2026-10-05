import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService, TokenExpiredError } from "@nestjs/jwt";
import { PrismaService } from "./prisma/prisma.service";

@Injectable()
export class authGuard implements CanActivate
{
    constructor(private jwt: JwtService, private prisma: PrismaService) {}

    async canActivate(context: ExecutionContext): Promise<boolean>
    {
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

            const user = await this.prisma.users.findUnique({
                where: { user_id: payload.user_id },
                select: {
                    user_id: true,
                    role: true
                }
            });
            if (!user)
            {
                const addtobalcklist = await this.prisma.blacklisted_tokens.create({
                    data: {
                        token: token,
                        expires_at: new Date(payload.exp * 1000)
                    }
                })
                
                throw new UnauthorizedException('token revoked');
            }
            if (user.role != 'pharmacy')
                throw new ForbiddenException('Pharmacy access only');
                

            const pharmacyData = await this.prisma.pharmacies.findUnique({
                where: {user_id: user.user_id}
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