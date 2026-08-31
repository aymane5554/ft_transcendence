"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AdminService = class AdminService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async get_users_service(dto) {
        try {
            let current_page = Number(dto.page);
            let where_filters = { role: dto.role };
            const limit = 10;
            if (dto.search) {
                const search_contains_numbers = /^[0-9]+$/.test(dto.search);
                if (search_contains_numbers)
                    Object.assign(where_filters, { phone: { contains: dto.search, mode: 'insensitive' } });
                else {
                    Object.assign(where_filters, { OR: [
                            { first_name: { contains: dto.search, mode: 'insensitive' } },
                            { last_name: { contains: dto.search, mode: 'insensitive' } },
                            { email: { contains: dto.search, mode: 'insensitive' } }
                        ] });
                }
            }
            if (dto.start_date && dto.end_date) {
                const start_date = new Date(dto.start_date);
                const end_date = new Date(dto.end_date);
                end_date.setHours(23, 59, 59, 999);
                if (end_date < start_date)
                    throw new common_1.BadRequestException('the end date cant before or the same as the start date');
                Object.assign(where_filters, { created_at: { gte: start_date, lte: end_date } });
            }
            else if (dto.start_date)
                Object.assign(where_filters, { created_at: { gte: new Date(dto.start_date) } });
            else if (dto.end_date)
                Object.assign(where_filters, { created_at: { lte: new Date(dto.end_date) } });
            const [total_users, users] = await this.prisma.$transaction([
                this.prisma.users.count({ where: where_filters }),
                this.prisma.users.findMany({
                    select: {
                        user_id: true,
                        first_name: true,
                        last_name: true,
                        email: true,
                        phone: true,
                        role: true,
                        created_at: true
                    },
                    where: where_filters,
                    orderBy: { created_at: dto.orderby },
                    skip: (current_page - 1) * limit,
                    take: limit
                })
            ]);
            const total_pages = Math.ceil(total_users / limit);
            return {
                users,
                metadata: { total_pages }
            };
        }
        catch (error) {
            console.log('[GET USERS ERROR]:', error);
            if (error instanceof common_1.HttpException)
                throw error;
            throw new common_1.InternalServerErrorException('something went wrong, try again later');
        }
    }
    async delete_users_service(user_id) {
        try {
            await this.prisma.users.delete({
                where: { user_id }
            });
            return { message: 'User deleted successfully' };
        }
        catch (error) {
            console.log(error);
            throw new common_1.InternalServerErrorException('something went wrong, try again later');
        }
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminService);
//# sourceMappingURL=admin.service.js.map