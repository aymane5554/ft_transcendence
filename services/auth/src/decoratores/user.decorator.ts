import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { GooglePayloadInterface, OnboardingPayloadInterface, PayloadInterface } from '../interfaces/interfaces'

export const UserDecorator = createParamDecorator((data: null, context: ExecutionContext) => {
    const user: PayloadInterface = context.switchToHttp().getRequest().user
    return user
})

export const OnbroadingUserDecorator = createParamDecorator((data: null, context: ExecutionContext) => {
    const user: OnboardingPayloadInterface = context.switchToHttp().getRequest().user
    return user
})

export const GoogleUserGmailDecorator = createParamDecorator((data: null, context: ExecutionContext) => {
    const user: GooglePayloadInterface = context.switchToHttp().getRequest().user
    return user
})