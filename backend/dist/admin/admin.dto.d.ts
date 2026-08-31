import { role } from '@prisma/client';
export declare class get_users_params_dto {
    page?: string;
    search?: string;
    role?: role;
    orderby?: 'asc' | 'desc';
    start_date?: string;
    end_date?: string;
}
