import { BadRequestException, InternalServerErrorException, Injectable, HttpException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { get_users_params_dto } from './admin.dto'

@Injectable()
export class AdminService {
    constructor( private prisma: PrismaService ) {}

    async get_users_service(dto: get_users_params_dto) {
        try {
            let current_page: number = Number(dto.page)
            let where_filters: any = { role: dto.role }
            const limit: number = 10
            if (dto.search) {
                const search_contains_numbers: boolean = /^[0-9]+$/.test(dto.search)
                if (search_contains_numbers)
                    Object.assign(where_filters, { phone: { contains: dto.search, mode: 'insensitive' } })
                else {
                    Object.assign(where_filters, { OR: [
                        { first_name: { contains: dto.search, mode: 'insensitive' } },
                        { last_name: { contains: dto.search, mode: 'insensitive' } },
                        { email: { contains: dto.search, mode: 'insensitive' } } ] })
                }
            }
            if (dto.start_date && dto.end_date) {
                const start_date: Date = new Date(dto.start_date)
                const end_date: Date = new Date(dto.end_date)
                end_date.setHours(23, 59, 59, 999)
                if (end_date < start_date)
                    throw new BadRequestException('the end date cant before or the same as the start date')
                Object.assign(where_filters, { created_at: { gte: start_date, lte: end_date } })
            }
            else if (dto.start_date)
                Object.assign(where_filters, { created_at: { gte: new Date(dto.start_date) } })
            else if (dto.end_date)
                Object.assign(where_filters, { created_at: { lte: new Date(dto.end_date) } })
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
            ])
            const total_pages = Math.ceil(total_users / limit)
            return {
                users,
                metadata: { total_pages }
            }
        } catch(error) {
            console.log('[GET USERS ERROR]:', error)
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }

    async delete_users_service(user_id: string) {
        try {
            await this.prisma.users.delete({
                where: { user_id }
            })
            return { message: 'User deleted successfully' }
        } catch(error) {
            console.log(error)
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }
}
