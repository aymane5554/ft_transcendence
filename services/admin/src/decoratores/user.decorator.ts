import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { PayloadInterface } from '../interfaces/interfaces'

export const UserDecorator = createParamDecorator((data: null, context: ExecutionContext) => {
    const user: PayloadInterface = context.switchToHttp().getRequest().user
    console.log(user)
    return user
})
