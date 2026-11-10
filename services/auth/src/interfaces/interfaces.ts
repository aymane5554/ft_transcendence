import { role } from "@prisma/client"

export interface PayloadInterface {
    user_id : string,
    role: role,
    purpose: "onbroading" | "access" | "2fa",
    iat: number
    exp: number
}

export interface TwoFactorPayloadInterface {
    user_id : string,
    purpose: "onbroading" | "access" | "2fa",
    iat: number
    exp: number
}

export interface OnboardingPayloadInterface {
    temporary_user_id : string,
    purpose: "onbroading" | "access" | "2fa",
    has_last_name: boolean,
    iat: number,
    exp: number
}

export interface GooglePayloadInterface {
    email: string,
    first_name: string,
    last_name: string
}