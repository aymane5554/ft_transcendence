import { role } from "@prisma/client"

export interface PayloadInterface {
    user_id : string,
    role: role,
    purpose: "onbroading" | "access" | "2fa",
    iat: number
    exp: number
}

export interface RequestUserInterface {
    user_id : string,
    role: 'admin' | 'superadmin',
}

export interface AdminInfosInterface {
    user_id : string,
    role: role,
    email: string,
    first_name: string,
    last_name: string,
    googleLogged: boolean
}

interface StringFilter {
    contains: string
    mode: 'insensitive'
}

interface DateFilter {
    gte?: Date
    lte?: Date
}

interface NumberFilter {
    gte?: number
    lte?: number
}

export interface UsersFiltersInterface {
    role?: role
    phone?: StringFilter
    AND?: {
        OR: {
            first_name?: StringFilter,
            last_name?: StringFilter,
            email?: StringFilter
        }[] 
    }[]
    created_at?: DateFilter
}

export interface PharmaciesFiltersInterface {
    status?: 'pending' | 'accepted' | 'rejected'
    region?: string
    city?: string
    users?: { phone: StringFilter }
    AND?: {
        OR?: {
            name?: StringFilter,
            users?: {
                OR: {
                    first_name?: StringFilter
                    last_name?: StringFilter
                }[]
            }
        }[]
    }[]
    created_at?: DateFilter
}

export interface ProductsFiltersInterface {
    name?: StringFilter
    verified?: boolean
    is_reimbursable?: boolean
    ppm_price?: NumberFilter
}

export interface AdminsFiltersInterface {
    role?: 'admin' | 'superadmin' | { in: Array<'admin' | 'superadmin'> }
}
