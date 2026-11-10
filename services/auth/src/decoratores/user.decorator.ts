import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export const UserDecorator = createParamDecorator((data: null, context: ExecutionContext) => {
    const user = context.switchToHttp().getRequest().user
    return user
})
