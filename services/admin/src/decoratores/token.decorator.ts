import { createParamDecorator, ExecutionContext, UnauthorizedException } from "@nestjs/common";

export const TokenDecorator = createParamDecorator((tokenName: string = 'access_token', context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest()
    const token: string = request.cookies?.[tokenName]
    return token
})
