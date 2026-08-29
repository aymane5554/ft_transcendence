import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "./prisma/prisma.service";

@Injectable()
export class authGuard implements CanActivate
{
    constructor(private jwt: JwtService) {}

    async canActivate(context: ExecutionContext): Promise<boolean>
    {
        const token = context.switchToHttp().getRequest().cookies['access_token'];

        if (!token)
            throw new UnauthorizedException();
        try
        {
            const payload = await this.jwt.verifyAsync(token);

            if (payload.role != 'pharmacy')
                throw new UnauthorizedException();

            context.switchToHttp().getRequest().user = payload;
            return true;
        } catch(err : any)
        {
            throw new UnauthorizedException();
        }
    }
}