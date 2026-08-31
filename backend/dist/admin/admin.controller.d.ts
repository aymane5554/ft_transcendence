import { AdminService } from './admin.service';
import { get_users_params_dto } from './admin.dto';
export declare class AdminController {
    private admin_service;
    constructor(admin_service: AdminService);
    getUsers(dto: get_users_params_dto): Promise<{
        users: {
            user_id: string;
            first_name: string;
            last_name: string;
            email: string;
            phone: string;
            role: import(".prisma/client").role;
            created_at: Date | null;
        }[];
        metadata: {
            total_pages: number;
        };
    }>;
    deleteUsers(user_id: string): Promise<{
        message: string;
    }>;
}
