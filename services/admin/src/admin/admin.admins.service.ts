import { BadRequestException, ConflictException, ForbiddenException, HttpException, InternalServerErrorException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { addAdminDto, UpdateAdminEmailDto, updateAdminPasswordDto, getAdminsDto } from '../dto/admin.dto'
import { users, Prisma } from '@prisma/client'
import * as bcrypt from 'bcrypt'
import { RequestUserInterface, AdminsFiltersInterface, AdminInfosInterface } from '../interfaces/interfaces'
import { AnalyticsNotifierService } from './analytics.notifier.service'

@Injectable()
export class AdminAdminsService {

    constructor(
        private prisma: PrismaService,
        private analyticsNotifier: AnalyticsNotifierService,
    ) {}

    async adminInfoService(requestUser: RequestUserInterface) {
        try {
            let googleLogged = false
            const admin = await this.prisma.users.findUnique({ where: { user_id: requestUser.user_id } })
            if (!admin)
                throw new NotFoundException('Admin not found')
            if (admin && !admin.password)
                googleLogged = true
            const infos: AdminInfosInterface = {
                user_id: admin!.user_id,
                role: admin!.role,
                email: admin!.email,
                first_name: admin!.first_name,
                last_name: admin!.last_name,
                googleLogged,
            }
            return { infos }
        } catch(error) {
            console.log("[ADMIN INFO ERROR]:", error)
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException("Something went wrong, try again later")
        }
    }

    async getAdminsService(dto: getAdminsDto) {
        try {
            let whereFilters: AdminsFiltersInterface
            if (dto.role)
                whereFilters = { role: dto.role }
            else
                whereFilters = {
                    role: {
                        in: ['superadmin', 'admin']
                    }
                }
            const admins = await this.prisma.users.findMany({
                select: {
                    user_id: true,
                    first_name: true,
                    last_name: true,
                    email: true,
                    phone: true,
                    role: true,
                    delete_at: true
                },
                where: whereFilters
            })
            return { admins }
        } catch(error) {
            console.log('[GET ADMINS ERROR]', error)
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async addAdminService(dto: addAdminDto) {
        try {
            dto.firstName = dto.firstName.trim()
            dto.lastName = dto.lastName.trim()
            dto.email = dto.email.trim()
            dto.phone_number = dto.phone_number.trim()
            const hashed_password: string = await bcrypt.hash(dto.password, 10)
            await this.prisma.users.create({
                data: {
                    first_name: dto.firstName,
                    last_name: dto.lastName,
                    email: dto.email,
                    phone: dto.phone_number,
                    region: dto.region,
                    city: dto.city,
                    role: 'admin',
                    password: hashed_password,
                    enable_2fa: true
                }
            })
            await this.analyticsNotifier.notify()
            return { message: 'Admin created successfully' }
        } catch(error) {
            console.log('[ADD ADMINS ERROR]', error)
            if (error instanceof Prisma.PrismaClientKnownRequestError) {
                if (error.code == 'P2002')
                    throw new ConflictException('Email already in use')
            }
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async updateAdminEmailService(dto: UpdateAdminEmailDto, requestUser: RequestUserInterface) {
        try {
            dto.updatedEmail = dto.updatedEmail.trim()
            const admin: users | null = await this.prisma.users.findUnique({ where: { user_id: requestUser.user_id } })
            if (!admin)
                throw new NotFoundException('User not found')
            if (!dto.updatedEmailPassword && admin.password)
                throw new BadRequestException('Password required')
            if (admin.password) {
                const passwordCheck: boolean = await bcrypt.compare(dto.updatedEmailPassword!, admin.password)
                if (!passwordCheck)
                    throw new UnauthorizedException('Password incorrect')
            }
            if (dto.updatedEmail === admin.email)
                throw new BadRequestException('Can\'t update the same email')
            await this.prisma.users.update({
                where: { user_id: requestUser.user_id },
                data: { email: dto.updatedEmail }
            })
            return { message: 'Email updated successfully' }
        } catch(error) {
            console.log('[UPDATE ADMIN EMAIL ERROR]', error)
            if (error instanceof Prisma.PrismaClientKnownRequestError) {
                if (error.code === 'P2025')
                    throw new NotFoundException('Admin not found')
                if (error.code === 'P2002')
                    throw new NotFoundException('Email already in use')
            }
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async updateAdminPasswordService(dto: updateAdminPasswordDto, requestUser: RequestUserInterface) {
        try {
            const admin: users | null = await this.prisma.users.findUnique({ where: { user_id: requestUser.user_id } })
            if (!admin)
                throw new NotFoundException('User not found')
            if (!dto.currentPassword && admin.password)
                throw new BadRequestException('Password required')
            if (admin.password) {
                const passwordCheck: boolean = await bcrypt.compare(dto.currentPassword!, admin.password)
                if (!passwordCheck)
                    throw new UnauthorizedException('Password incorrect')
                const oldPasswordMatch = await bcrypt.compare(dto.newPassword, admin.password)
                if (oldPasswordMatch)
                    throw new BadRequestException('New password matches the old one')
            }
            const newHashedPassword = await bcrypt.hash(dto.newPassword, 10)
            await this.prisma.users.update({
                where: { user_id: requestUser.user_id },
                data: { password: newHashedPassword }
            })
            return { message: 'Password changed successfully' }
        } catch(error) {
            console.log('[UPDATE ADMIN password ERROR]', error)
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025')
                throw new NotFoundException('Admin not found')
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async deleteAdminService(id: string, requestUser: RequestUserInterface) {
        try {
            const admin: users | null = await this.prisma.users.findUnique({ where: { user_id: id } })
            if (!admin)
                throw new NotFoundException('User not found')
            if (admin.user_id === requestUser.user_id)
                throw new ForbiddenException('Admin can\'t delete theirselfs')
            await this.prisma.users.update({
                where: { user_id: admin.user_id },
                data: {
                    deleted_by_admin: true,
                    delete_at: new Date(Date.now() + (24 * 60 * 60 * 1000))
                }
            })
            return { message: 'Admin deleted successfully' }
        } catch(error) {
            console.log('[DELETE USER ERROR]:', error)
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025')
                throw new NotFoundException('Admin not found')
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async cancelDeleteAdminService(id: string) {
        try {
            await this.prisma.users.update({
                where: { user_id: id },
                data: {
                    deleted_by_admin: false,
                    delete_at: null
                }
            })
            return { message: 'Admin deletion canceled successfully' }
        } catch(error) {
            console.log('[CANCEL DELETE USER ERROR]:', error)
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025')
                throw new NotFoundException('Admin not found')
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }
}
