import { UnauthorizedException, CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { readFileSync } from 'fs'

@Injectable()
export class AdminGuard implements CanActivate {
    constructor ( private jwt: JwtService ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest()
        const token: string = request.headers.authorization;
        if (!token)
            throw new UnauthorizedException('no token provided')
        try {
            const public_key: string = readFileSync(__dirname + '/../../keys/public.key', 'utf-8')
            request['user'] = await this.jwt.verifyAsync(token, { publicKey: public_key, algorithms: ['RS256'] })
            return true
        } catch (error) {
            console.log(error)
            throw new UnauthorizedException('invalid token')
        }
    }
}
