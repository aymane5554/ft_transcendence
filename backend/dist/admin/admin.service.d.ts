import { PrismaService } from '../prisma/prisma.service';
import { get_users_params_dto } from './admin.dto';
export declare class AdminService {
    private prisma;
    constructor(prisma: PrismaService);
    get_users_service(dto: get_users_params_dto): Promise<{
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
    delete_users_service(user_id: string): Promise<{
        message: string;
    }>;
}
