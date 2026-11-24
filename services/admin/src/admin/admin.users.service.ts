import { BadRequestException, InternalServerErrorException, Injectable, HttpException, NotFoundException, ForbiddenException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { Request } from 'express'
import { MailService } from '../mail/mail.service'
import { getUsersParamsDto, UpdateUserRoleDto } from '../dto/users.dto'
import { users, Prisma } from '@prisma/client'
import { pdfgeneration } from './gdpr_info_gen'
import { RequestUserInterface, UsersFiltersInterface } from '../interfaces/interfaces'
import { AnalyticsNotifierService } from './analytics.notifier.service'
import { PharmacyAvatarService } from './pharmacy.avatar.service'
import { RedisService } from '../redis/redis.service'

@Injectable()
export class AdminUsersService {

    constructor(
        private prisma: PrismaService,
        private mailer: MailService,
        private readonly pdfgen: pdfgeneration,
        private analyticsNotifier: AnalyticsNotifierService,
        private avatars: PharmacyAvatarService,
        private redis: RedisService
    ) {}

    async getUsersService(dto: getUsersParamsDto) {
        try {
            dto.search = dto.search?.trim()
            let currentPage: number = Number(dto.page)
            const whereFilters: UsersFiltersInterface = { role: dto.role }
            const limit: number = 7
            if (dto.search) {
                const searchContainsNumbers: boolean = /^[0-9]+$/.test(dto.search)
                if (searchContainsNumbers)
                    whereFilters.phone = { contains: dto.search, mode: 'insensitive' }
                else {
                    const words = dto.search.split(/\s+/)
                    whereFilters.AND = words.map(word => ({
                        OR: [
                            { first_name: { contains: word, mode: 'insensitive' } },
                            { last_name: { contains: word, mode: 'insensitive' } },
                            { email: { contains: word, mode: 'insensitive' } }
                        ]
                    }))
                }
            }
            if (dto.startDate && dto.endDate) {
                const startDate = new Date(dto.startDate)
                const endDate = new Date(dto.endDate)
                endDate.setHours(23, 59, 59, 999)
                if (endDate < startDate)
                    throw new BadRequestException('The end date can\'t be before the start date')
                whereFilters.created_at = { gte: startDate, lte: endDate }
            }
            else if (dto.startDate) {
                const startDate = new Date(dto.startDate)
                whereFilters.created_at = { gte: startDate }
            }
            else if (dto.endDate) {
                const endDate = new Date(dto.endDate)
                endDate.setHours(23, 59, 59, 999)
                whereFilters.created_at = { lte: endDate }
            }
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
                        created_at: true,
                        delete_at: true
                    },
                    where: whereFilters,
                    orderBy: { created_at: dto.orderby },
                    skip: (currentPage - 1) * limit,
                    take: limit
                })
            ])
            const totalPages = Math.ceil(totalUsers / limit)
            return { users, metadata: { totalPages } }
        } catch(error) {
            console.log('[GET USERS ERROR]:', error)
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async deleteUserService(user_id: string, requestUser: RequestUserInterface) {
        try {
            const user: users | null = await this.prisma.users.findUnique({ where: { user_id } })
            if (!user)
                throw new NotFoundException('User not found')
            if (user.user_id === requestUser.user_id)
                throw new ForbiddenException('Admin can\'t delete theirselfs')
            if (user.role === 'superadmin')
                throw new ForbiddenException('This action is forbidden')
            if (user.role === 'admin' && requestUser.role !== 'superadmin')
                throw new ForbiddenException('This action is forbidden')
            await this.prisma.users.update({
                where: { user_id },
                data: {
                    deleted_by_admin: true,
                    delete_at: new Date(Date.now() + (24 * 60 * 60 * 1000))
                }
            })
            await this.analyticsNotifier.notify()
            return { message: 'User deleted successfully' }
        } catch(error) {
            console.log('[DELETE USER ERROR]:', error)
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async cancelDeleteUserService(user_id: string, requestUser: RequestUserInterface) {
        try {
            const user: users | null = await this.prisma.users.findUnique({ where: { user_id } })
            if (!user)
                throw new NotFoundException('User not found')
            if (user.role === 'admin' && requestUser.role !== 'superadmin')
                throw new ForbiddenException('This action is forbidden')
            if ((user.role === 'admin' || user.role === 'superadmin') && requestUser.role !== 'superadmin')
                throw new ForbiddenException('This action is forbidden')
            await this.prisma.users.update({
                where: { user_id },
                data: {
                    deleted_by_admin: false,
                    delete_at: null
                }
            })
            await this.analyticsNotifier.notify()
            return { message: 'User deletion canceled successfully' }
        } catch(error) {
            console.log('[CANCEL DELETE USER ERROR]:', error)
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025')
                throw new NotFoundException('User not found')
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async updateUserRole(dto: UpdateUserRoleDto, access_token: string) {
        try {
            const now = new Date();
            const avatarId = await this.prisma.$transaction(async (tx) => {
                const user = await tx.users.findUnique({ where: { user_id: dto.id } })
                if (!user)
                    throw new NotFoundException("User not found")

                await tx.users.update({
                    where: {
                        user_id: user.user_id,
                        role: { in: ['client', 'pharmacy'] },
                    },
                    data: { role: dto.role, change_role: now },
                });

				if (user.role === 'pharmacy')
					await tx.conversations.deleteMany({ where: { ph_id: user.user_id } })
				else if (user.role === 'client')
					await tx.conversations.deleteMany({ where: { user_id: user.user_id } })

                if (dto.role !== 'client')
                    return null

                const pharmacy = await tx.pharmacies.findUnique({
                    where: { user_id: user.user_id },
                });
                if (!pharmacy)
                    return null;

                await tx.pharmacies.delete({ where: { user_id: user.user_id } });
                return pharmacy.ph_avatar_id ?? null;
            });

            if (avatarId)
                await this.avatars.deletePharmacyAvatar(avatarId, access_token);

            try {
                await this.redis.set(`change_role:${dto.id.toLowerCase()}`, now.toISOString(), 'EX', 60 * 60 * 24);
            } catch (err: any) {
                console.log('[changed role date update in redis]: ', err.message);
            }

            await this.analyticsNotifier.notify();
            
			return { message: 'Role updated successfully' };
        } catch(error) {
            console.log('[UPDATE USER ROLE ERROR]:', error)
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025')
                throw new NotFoundException('role cant be changed')
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async deleteuser(req: Request)
    {
        try
        {
            const payload: any = req['user'];
            if (!payload)
                throw new InternalServerErrorException('Something went wrong, try again later');
            
            const user = await this.prisma.users.findUnique({
                where: {user_id: payload.user_id }
            })

            if (!user)
                throw new NotFoundException('User Not Found');

            if (user.role === 'superadmin')
                throw new ForbiddenException('Superadmin account cannot be self-deleted');

            if (user.delete_at)
                throw new BadRequestException('Account deletion is already scheduled');

            const deletion_date = new Date();
            deletion_date.setDate(deletion_date.getDate() + 14);

            const formated_date  = deletion_date.toLocaleDateString('en-GB', {
                timeZone: 'UTC',
                day: 'numeric',
                month: 'numeric',
                year: 'numeric',
            })

            await this.mailer.send_deletion_notife_Email(user.email, `Your account will be deleted on ${formated_date}. If you log in before then, your deletion request will be canceled.`);

            await this.prisma.users.update({
                where: { user_id: user.user_id },
                data: {
                    delete_at: deletion_date
                }
            })
            await this.analyticsNotifier.notify();
            return { message: 'Account deletion scheduled' };
        } catch(error) {
            console.log('[GDPR DELETE REQUEST]', error);
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async requestData(req: Request)
    {
        try{
            const payload: any = req['user'];
            if (!payload)
                throw new InternalServerErrorException('Something went wrong, try again later');
            
            const user = await this.prisma.users.findUnique({
                where: { user_id: payload.user_id }
            })
    
            if (!user)
                throw new NotFoundException('User Not Found');

            const buff = await this.pdfgen.gen(user);
            if (buff)
            {
                await this.mailer.sendDataExport(user.email, buff);
            }
        } catch(error) {
            console.log('[GDPR PDF GENERATION]', error);
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }
}
