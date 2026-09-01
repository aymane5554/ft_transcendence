import { BadRequestException, InternalServerErrorException, Injectable, HttpException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { get_users_params_dto } from './admin.dto'
import { users } from '@prisma/client'

@Injectable()
export class AdminService {
    constructor( private prisma: PrismaService ) {}

    async getUsersService(dto: get_users_params_dto) {
        try {
            let currentPage: number = Number(dto.page)
            const whereFilters: any = { role: dto.role }
            const limit: number = 10
            if (dto.search) {
                const search_contains_numbers: boolean = /^[0-9]+$/.test(dto.search)
                if (search_contains_numbers)
                    whereFilters.phone = { contains: dto.search, mode: 'insensitive' }
                else {
                    whereFilters.OR = [
                        { first_name: { contains: dto.search, mode: 'insensitive' } },
                        { last_name: { contains: dto.search, mode: 'insensitive' } },
                        { email: { contains: dto.search, mode: 'insensitive' } }
                    ]
                }
            }
            if (dto.startDate && dto.endDate) {
                const startDate: Date = new Date(dto.startDate)
                const endDate: Date = new Date(dto.endDate)
                endDate.setHours(23, 59, 59, 999)
                if (endDate < startDate)
                    throw new BadRequestException('the end date cant before or the same as the start date')
                whereFilters.created_at = { gte: startDate, lte: endDate }
            }
            else if (dto.startDate)
                whereFilters.created_at = { gte: new Date(dto.startDate) }
            else if (dto.endDate)
                whereFilters.created_at = { lte: new Date(dto.endDate) }
            const [totalUsers, users] = await this.prisma.$transaction([
                this.prisma.users.count({ where: whereFilters }),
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
                    where: whereFilters,
                    orderBy: { created_at: dto.orderby },
                    skip: (currentPage - 1) * limit,
                    take: limit
                })
            ])
            const totalPages = Math.ceil(totalUsers / limit)
            return {
                users,
                metadata: { totalPages }
            }
        } catch(error) {
            console.log('[GET USERS ERROR]:', error)
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }

    async deleteUserService(user_id: string) {
        try {
            const users: users | null = await this.prisma.users.findUnique({ where: { user_id } })
            if (!users)
                throw new NotFoundException('user not found')
            await this.prisma.users.delete({ where: { user_id } })
            return { message: 'User deleted successfully' }
        } catch(error) {
            console.log(error)
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }

    async addAdminService(user_id: string) {
        try {
            const users: users | null = await this.prisma.users.findUnique({ where: { user_id } })
            if (!users)
                throw new NotFoundException('user not found')
            await this.prisma.users.update({ where: { user_id }, data: { role: 'admin' } })
            return { message: 'changed role successfully' }
        } catch(error) {
            console.log(error)
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }
}
