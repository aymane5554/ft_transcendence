export interface PayloadInterface {
    user_id : string,
    role: 'admin' | 'superadmin',
    email: string,
    purpose: string,
    first_name: string,
    last_name: string,
    oauth: boolean,
    iat: number,
    exp: number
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
    role?: 'client' | 'pharmacy' | 'admin' | 'superadmin'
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
