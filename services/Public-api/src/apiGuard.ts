import { BadRequestException, CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { PrismaService } from "./prisma/prisma.service";


@Injectable()
export class apiGuard implements CanActivate
{
    constructor (private readonly prisma: PrismaService) {}

    async canActivate(context: ExecutionContext): Promise<boolean>
    {
        const api_token = context.switchToHttp().getRequest().headers['token'];

        if (!api_token || typeof api_token !== 'string' || api_token.length !== 48)
            throw new UnauthorizedException('Please Provide a valid token or contact admin to get one');

        if (!api_token)
            throw new UnauthorizedException('Please Provide a valid token or contact admin to get one');


        const check = await this.prisma.publicapi_clients.findUnique({
                where: { token: api_token }
            });

        if (!check)
            throw new UnauthorizedException('Please Provide a valid token or contact admin to get one');

        return true;
    }
}
