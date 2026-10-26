import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { PrismaService } from "./prisma/prisma.service";


@Injectable()
export class apiGuard implements CanActivate
{
    constructor (private readonly prisma: PrismaService) {}

    async canActivate(context: ExecutionContext): Promise<boolean>
    {
        const api_token = context.switchToHttp().getRequest().headers['token'];

        if (!api_token)
            throw new UnauthorizedException('Please Provide a valid token or contact admin');

        const data = await this.prisma.publicapi_clients.findUnique({
            where: {token: api_token}
        })

        if (!data)
            throw new UnauthorizedException('Please Provide a valid token or contact admin');

        return true;
    }
}
