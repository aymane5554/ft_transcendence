export interface PayloadInterface {
    user_id : string,
    role: 'client' | 'pharmacy' | 'admin' | 'superadmin',
    purpose: string
    iat: number
    exp: number
}

export interface OnboardingPayloadInterface {
    temporary_user_id : string,
    purpose: string,
    has_last_name: boolean,
    iat: number,
    exp: number
}

export interface GooglePayloadInterface {
    email: string,
    first_name: string,
    last_name: string
}