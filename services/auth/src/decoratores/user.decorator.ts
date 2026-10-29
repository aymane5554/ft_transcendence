import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { OnboardingPayloadInterface, PayloadInterface } from '../interfaces/interfaces'

export const UserDecorator = createParamDecorator((data: null, context: ExecutionContext) => {
    const user: PayloadInterface = context.switchToHttp().getRequest().user
    console.log(user)
    return user
})

export const OnbroadingUserDecorator = createParamDecorator((data: null, context: ExecutionContext) => {
    const user: OnboardingPayloadInterface = context.switchToHttp().getRequest().user
    return user
})
