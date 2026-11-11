import { BadRequestException, InternalServerErrorException, Injectable, HttpException, NotFoundException, ConflictException, UnauthorizedException, ForbiddenException, StreamableFile, BadGatewayException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { Request } from 'express'
import { MailService } from '../mail/mail.service'
import { getUsersParamsDto, UpdateUserRoleDto } from '../dto/users.dto'
import { getPharmaciesParamsDto, acceptRejectPharmacyDto } from '../dto/pharmacies.dto'
import { getProductsParamsDto, verifyRejectProductDto, AddProductDto} from '../dto/products.dto'
import { addAdminDto, UpdateAdminEmailDto, updateAdminPasswordDto, getAdminsDto } from '../dto/admin.dto'
import { PeriodStockAnalyticsDto, CitiesAnalyticsDto } from '../dto/analytics.dto'
import { users } from '@prisma/client'
import * as bcrypt from 'bcrypt'
import * as crypto from 'crypto';
import { Prisma } from '@prisma/client';
import { pdfgeneration } from './gdpr_info_gen';
import * as csv from "fast-csv";
import { RequestUserInterface, UsersFiltersInterface, PharmaciesFiltersInterface, ProductsFiltersInterface, AdminsFiltersInterface, AdminInfosInterface } from '../interfaces/interfaces';
import { public_api_clients_dto } from '../dto/public_api_client.dto'
import { WsException } from '@nestjs/websockets';

@Injectable()
export class AdminService {
    constructor( private prisma: PrismaService, private mailer: MailService, private readonly pdfgen: pdfgeneration) {}

    private async notifyAnalytics() {
        try {
            await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/analytics`, {
                method: 'POST',
                headers: { 'send-analytics-key': `${process.env.SEND_ANALYTICS_KEY}` }
            })
        } catch(error) {
            console.log("[NOTIFY ANALYTICS ERROR]:", error)
        }
    }

    private async deletePharmacyAvatar(ph_avatar_id: string, access_token: string) {
        try {
            await fetch(`${process.env.UPLOAD_URL_TRANS_NETWORK}/file/${ph_avatar_id}`, {
                method: 'DELETE',
                headers: { Cookie: `access_token=${access_token}` },
            })
        } catch(error) {
            console.log("[DELETE PHARMACY AVATAR ERROR]:", error)
        }
    }

    async adminInfoService(requestUser: RequestUserInterface) {
        try {
            let googleLogged = false
            const admin = await this.prisma.users.findUnique({ where: { user_id: requestUser.user_id } })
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
            console.log("[CHECK GOOGLE LOGGED ERROR]:", error)
            throw new InternalServerErrorException("Something went wrong, try again later")
        }
    }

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
            await this.prisma.users.update({
                where: { user_id },
                data: {
                    deleted_by_admin: false,
                    delete_at: null
                }
            })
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
            if (dto.role === 'client') {
                const pharmacy = await this.prisma.pharmacies.findUnique({ where: { user_id: dto.id } })
                if (pharmacy) {
                    try {
                        if (pharmacy.ph_avatar_id)
                            await this.deletePharmacyAvatar(pharmacy.ph_avatar_id, access_token)
                        await this.prisma.pharmacies.delete({
                            where: { user_id: dto.id }
                        })
                    } catch(error) {
                        console.log('[DELETE PHARMACY ERROR]', error)
                        throw new InternalServerErrorException('Something went wrong while deleting the pharmacy, try again later')
                    }
                }
            }
            await this.prisma.users.update({
                where: {
                    user_id: dto.id,
                    role: { in: ['client', 'pharmacy'] }
                },
                data: { role: dto.role }
            })
			await this.notifyAnalytics()
            return { message: 'Role updated successfully' }
        } catch(error) {
            console.log('[UPDATE USER ROLE ERROR]:', error)
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025')
                throw new NotFoundException('User not found or role cant be changed')
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async getPharamaciesService(dto: getPharmaciesParamsDto) {
        try {
            dto.search = dto.search?.trim()
            let currentPage: number = Number(dto.page)
            const limit: number = 7
            const whereFilters: PharmaciesFiltersInterface = { status: dto.status, region: dto.region, city: dto.city }
            if (dto.search) {
                const searchContainsNumbers: boolean = /^[0-9]+$/.test(dto.search)
                if (searchContainsNumbers)
                    whereFilters.users = { phone: { contains: dto.search, mode: 'insensitive' } }
                else {
                    const words = dto.search.split(/\s+/)
                    whereFilters.AND = words.map(word => ({
                        OR: [
                            { name: { contains: word, mode: 'insensitive' } },
                            { users: {
                                OR: [
                                    { first_name: { contains: word, mode: 'insensitive' } },
                                    { last_name: { contains: word, mode: 'insensitive' } }
                                ]
                            }}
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
                whereFilters.created_at = { lte: endDate }
            }
            const [totalPharmacies, pharmacies] = await this.prisma.$transaction([
                this.prisma.pharmacies.count({ where: whereFilters }),
                this.prisma.pharmacies.findMany({
                    select: {
                        ph_id: true,
                        name: true,
                        city: true,
                        region: true,
                        phone: true,
                        longitude: true,
                        latitude: true,
                        status: true,
                        created_at: true,
                        inpe: true,
                        rc: true,
                        patente: true,
                        ph_avatar_id: true,
                        users: { select: { first_name: true, last_name: true, email: true } }
                    },
                    where: whereFilters,
                    orderBy: { created_at: dto.orderby },
                    skip: (currentPage - 1) * limit,
                    take: limit
                })
            ])
            const totalPages = Math.ceil(totalPharmacies / limit)
            return { pharmacies, metadata: { totalPages } }
        } catch(error) {
            console.log('[GET PHARMACIES ERROR]:', error)
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async acceptRejectPharmacyService(dto: acceptRejectPharmacyDto) {
        try {
            dto.message = dto.message?.trim()
            if (dto.status === 'rejected') {
                await this.prisma.pharmacies.delete({ where: { ph_id: dto.ph_id } })
                await this.mailer.sendRejectEmail(dto.email, dto.message)
				await this.notifyAnalytics()
                return { message: 'Pharmacy rejected' }
            }
            await this.prisma.pharmacies.update({ where: { ph_id: dto.ph_id }, data: { status: dto.status } })
            await this.mailer.sendAcceptEmail(dto.email)
			await this.notifyAnalytics()
            return { message: 'Pharmacy accepted' }
        } catch(error) {
            console.log('[REJECT ACCEPT PHARMACY ERROR]:', error)
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025')
                throw new NotFoundException('pharmacy not found')
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async deletePharmacyService(ph_id: string, access_token: string) {
        try {
            const pharmacy = await this.prisma.pharmacies.findUnique({ where: { ph_id } })
            if (!pharmacy)
                throw new NotFoundException('Pharmacy not found')
            if (pharmacy.ph_avatar_id)
                await this.deletePharmacyAvatar(pharmacy.ph_avatar_id, access_token)
            await this.prisma.pharmacies.delete({ where: { ph_id } })
			await this.notifyAnalytics()
            return { message: 'Pharmacy deleted successfully' }
        } catch(error) {
            console.log('[DELETE PHARMACY ERROR]:', error)
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async getProductsService(dto: getProductsParamsDto) {
        try {
            dto.search = dto.search?.trim()
            let currentPage: number = Number(dto.page)
            const whereFilters: ProductsFiltersInterface = {}
            const limit: number = 7
            if (dto.search)
                whereFilters.name = { contains: dto.search, mode: 'insensitive' }
            if (dto.verify)
                whereFilters.verified = dto.verify === 'Yes'
            if (dto.isReimbursable)
                whereFilters.is_reimbursable = dto.isReimbursable === 'Yes'
            if (dto.ppmEndPrice && dto.ppmStartPrice) {
                const ppmStartPrice = Number(dto.ppmStartPrice)
                const ppmEndPrice = Number(dto.ppmEndPrice)
                if (ppmEndPrice < ppmStartPrice)
                    throw new BadRequestException('Ppm end price can\'t be less ppm start price')
                whereFilters.ppm_price = { gte: ppmStartPrice, lte: ppmEndPrice }
            }
            else if (dto.ppmStartPrice)
                whereFilters.ppm_price = { gte: Number(dto.ppmStartPrice) }
            else if (dto.ppmEndPrice)
                whereFilters.ppm_price = { lte: Number(dto.ppmEndPrice) }
            const [totalProducts, tmpProducts] = await this.prisma.$transaction([
                this.prisma.products.count({ where: whereFilters }),
                this.prisma.products.findMany({
                    select: {
                        pr_id: true,
                        name: true,
                        form: true,
                        dosage: true,
                        manufacturer: true,
                        amm_number: true,
                        ppm_price: true,
                        tableau: true,
                        is_reimbursable: true,
                        base_remboursement: true,
                        verified: true,
                        category: true
                    },
                    where: whereFilters,
                    skip: (currentPage - 1) * limit,
                    take: limit
                })
            ])
            const products = tmpProducts.map(product => ({
                ...product,
                ppm_price: product.ppm_price.toNumber(),
                base_remboursement: product.base_remboursement?.toNumber(),
                amm_number: product.amm_number !== null ? Number(product.amm_number) : null
            }))
            const totalPages = Math.ceil(totalProducts / limit)
            return { products, metadata: { totalPages } }
        } catch(error) {
            console.log('[GET USERS ERROR]:', error)
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async addProductsService(dto: AddProductDto) {
        try {
            dto.name = dto.name.trim()
            dto.form = dto.form.trim()
            dto.dosage = dto.dosage?.trim()
            dto.category = dto.category.trim()
            dto.manufacturer = dto.manufacturer.trim()
            dto.amm_number = dto.amm_number?.trim()
            dto.tableau = dto.tableau?.trim()
            dto.price = dto.price.trim()
            dto.base_reimbursement = dto.base_reimbursement?.trim()

            if (!dto.reimbursable && dto.base_reimbursement)
                throw new BadRequestException('Can\'t send base reimbursement without selecting reimbursable')
            if (dto.reimbursable) {
                if (!dto.base_reimbursement)
                    throw new BadRequestException('Base reimbursement must be provided')
                if (Number(dto.base_reimbursement) < 0)
                    throw new BadRequestException('Base reimbursement can\'t be negative')
            }

            await this.prisma.products.create({
                data: {
                    name: dto.name,
                    form: dto.form,
                    dosage: dto.dosage,
                    manufacturer: dto.manufacturer,
                    amm_number: dto.amm_number,
                    ppm_price: dto.price,
                    tableau: dto.tableau,
                    is_reimbursable: dto.reimbursable,
                    base_remboursement: dto.base_reimbursement,
                    verified: true,
                    category: dto.category
                }
            })
            return { message: 'Product added successfully' }
        } catch(error) {
            console.log('[ADD PRODUCT ERROR]', error)
            if (error instanceof Prisma.PrismaClientKnownRequestError) {
                if (error.code == 'P2002')
                    throw new ConflictException('Product already exists')
            }
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async verifyRejectProductService(dto: verifyRejectProductDto) {
        try{
            if (!dto.verify) {
                await this.prisma.products.delete({ where: { pr_id: dto.pr_id } })
                await this.notifyAnalytics()
                return { message: 'Product rejected' }
            }
            await this.prisma.products.update({ where: { pr_id: dto.pr_id }, data: { verified: true } })
            await this.notifyAnalytics()
            return { message: 'Product verified' }
        } catch(error) {
            console.log('[GET USERS ERROR]:', error)
            if (error instanceof HttpException)
                throw error
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025')
                throw new NotFoundException('Product not found')
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async deleteProductService(pr_id: string) {
        try {
            await this.prisma.products.delete({ where: { pr_id } })
			await this.notifyAnalytics()
            return { message: 'Product deleted successfully' }
        } catch(error) {
            console.log('[DELETE PRODUCT ERROR]:', error)
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025')
                throw new NotFoundException('Product not found')
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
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
            await this.notifyAnalytics()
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
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025')
                throw new NotFoundException('Admin not found')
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

    private async getListedProductsWeekMonth(start: Date, end: Date, in_stock: boolean) {
        const rows = await this.prisma.listed_products.findMany({ 
            where: {created_at: { gte: start, lt: end }, in_stock },
            select: { created_at: true } 
        })
        const days: {key: string, label: string, total: number}[] = []
        for (let day =  new Date(start); day < end; day.setDate(day.getDate() + 1)) {
            days.push({
                key: day.toDateString(),
                label: day.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', }).replace(' ', '/'),
                total: 0
            })
        }
        for (const row of rows) {
            const day = days.find(d => d.key === row.created_at?.toDateString())
            if (day)
                day.total++
        }
        return days.map(({label, total}) => ({label, total}))
    }

    private async getListedProductsYear(start: Date, end: Date, in_stock: boolean) {
        const rows = await this.prisma.listed_products.findMany({ 
            where: {created_at: { gte: start, lt: end }, in_stock},
            select: { created_at: true }
        })

        const months: { key: string , label: string, total: number}[] = []
        for(let day = new Date(start); day < end; day.setMonth(day.getMonth() + 1)) {
            months.push({
                key: `${day.getFullYear()} - ${day.getMonth()}`,
                label:  day.toLocaleDateString('en-GB', { month: 'short', }),
                total: 0
            })
        }
        for (const row of rows) {
            const month = months.find(m => m.key === `${row.created_at?.getFullYear()} - ${row.created_at?.getMonth()}`)
            if (month)
                month.total++
        }
        return months.map(({label, total}) => ({label, total}))
    }

    async getPeriodStockAnalyticsService(dto: PeriodStockAnalyticsDto) {
        try {
            const now = new Date()
    
            let listedProductsStats: { label: string, total: number }[] = []
            if (dto.period === 'week') {
                const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6)
                const weekEnd = new Date(now.getTime())
                listedProductsStats = await this.getListedProductsWeekMonth(weekStart, weekEnd, dto.inStock)
            }
            else if (dto.period === 'month') {
                const monthStart = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate() + 1)
                const monthEnd = new Date(now.getTime())
                listedProductsStats = await this.getListedProductsWeekMonth(monthStart, monthEnd, dto.inStock)
            }
            else if (dto.period === 'year') {
                const yearStart = new Date(now.getFullYear() - 1, now.getMonth() + 1)
                const yearEnd = new Date(now.getTime())
                listedProductsStats = await this.getListedProductsYear(yearStart, yearEnd, dto.inStock)
            }
    
            return { listedProductsStats }
        } catch (error) {
            console.log('[GET PERIOD STOCK ANALYTICS ERROR]: ', error)
            throw new WsException('Something went wrong, try again later')
        }
    }

    async getCitiesAnalyticsService(dto: CitiesAnalyticsDto) {
        try {
            const tmpCities = await this.prisma.pharmacies.groupBy({
                by: ["city"],
                where: { status: 'accepted', region: dto.region },
                _count: { _all: true }
            })
            const cities = tmpCities.map( c => ({ label: c.city, total: c._count._all }) )
            return { cities }
        } catch (error) {
            console.log('[GET CITIES ANALYTICS ERROR]: ', error)
            throw new WsException('Something went wrong, try again later')
        }
    }

    async getAnalyticsService() {
        try {
            const now = new Date()
            const thisMonth = new Date(now.getFullYear(), now.getMonth())
    
            const totalUsers = await this.prisma.users.count()
            const usersThisMonth = await this.prisma.users.count({ where: { created_at: { gte: thisMonth } } })
            const totalAcceptedPharmacies =  await this.prisma.pharmacies.count({ where: { status: 'accepted' } })
            const totalPendingPharmacies =  await this.prisma.pharmacies.count({ where: { status: 'pending' } })
    
            const totalSuperadmins = await this.prisma.users.count({ where: { role: 'superadmin' } })
            const totalAdmins = await this.prisma.users.count({ where: { role: 'admin' } })
            const totalClients = await this.prisma.users.count({ where: { role: 'client' } })
            const totalPharmacies = await this.prisma.users.count({ where: { role: 'pharmacy' } })
    
            const yearStart = new Date(now.getFullYear() - 1, now.getMonth() + 1)
            const yearEnd = new Date(now.getTime())
            const listedProductsStats = await this.getListedProductsYear(yearStart, yearEnd, true)
    
            const tmpRegions = await this.prisma.pharmacies.groupBy({
                by: ["region"],
                where: { status: 'accepted' },
                _count: { _all: true }
            })
            const regions = tmpRegions.map( r => ({ label: r.region, total: r._count._all }) ).sort((a, b) => b.total - a.total).slice(0, 5)
    
            const tmpCities = await this.prisma.pharmacies.groupBy({
                by: ["city"],
                where: { status: 'accepted', region: 'Tanger-Tetouan-Al Hoceima' },
                _count: { _all: true }
            })
            const cities = tmpCities.map( c => ({ label: c.city, total: c._count._all }) )
    
            return {
                totalUsers, usersThisMonth, totalAcceptedPharmacies, totalPendingPharmacies,
                totalSuperadmins, totalAdmins, totalClients, totalPharmacies,
                listedProductsStats,
                regions, cities
            }
        } catch (error) {
            console.log('[GET ANALYTICS ERROR]: ', error)
            throw new WsException('Something went wrong, try again later')
        }
    }

    async exportanaliticstocsv() {
        const now = new Date();
        const thisMonth = new Date(now.getFullYear(), now.getMonth());

        const totalUsers = await this.prisma.users.count();
        const usersThisMonth = await this.prisma.users.count({ where: { created_at: { gte: thisMonth } } });
        const totalAcceptedPharmacies =  await this.prisma.pharmacies.count({ where: { status: 'accepted' } });
        const totalPendingPharmacies =  await this.prisma.pharmacies.count({ where: { status: 'pending' } });
        
        const totalSuperadmins = await this.prisma.users.count({ where: { role: 'superadmin' } });
        const totalAdmins = await this.prisma.users.count({ where: { role: 'admin' } });
        const totalClients = await this.prisma.users.count({ where: { role: 'client' } });
        const totalPharmacies = await this.prisma.users.count({ where: { role: 'pharmacy' } });

        const obj = {
            totalUsers, usersThisMonth, totalAcceptedPharmacies, totalPendingPharmacies,
            totalSuperadmins, totalAdmins, totalClients, totalPharmacies
        };

        const buff = await csv.writeToBuffer([obj], {headers: true});

        return new StreamableFile(buff);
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
    
            const deletion_date = new Date();
            deletion_date.setDate(deletion_date.getDate() + 14);
    
            const update = await this.prisma.users.update({
                where: { user_id: user.user_id },
                data: {
                    delete_at: deletion_date
                }
            })
    
            const formated_date  = deletion_date.toLocaleDateString('en-GB', {
                timeZone: 'UTC',
                day: 'numeric',
                month: 'numeric',
                year: 'numeric',
            })
    
            await this.mailer.send_deletion_notife_Email(user.email, `Your account will be deleted on ${formated_date}. If you log in before then, your deletion request will be canceled.`);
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

    async get_public_api_clients(){
        try{
            const clients  = await this.prisma.publicapi_clients.findMany({
                select:{
                    id: true,
                    full_name: true,
                    email: true,
                    created_at: true
                }
            });

            return clients;
        } catch(error) {
            console.log('[public_api_clients]', error);
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async add_public_api_clients(body: public_api_clients_dto)
    {
        try{
            const token = crypto.randomBytes(24).toString('hex');

            const insert = await this.prisma.publicapi_clients.create({
                data: {
                    full_name: body.fullname,
                    email: body.email,
                    token: token
                }
            });

            try{
                await this.mailer.send_public_api_token(insert.email, token);
            }
            catch(err: any)
            {
                throw new BadGatewayException("Failed To Send The Token To The Client, Please Try Again Later");
            }

            return {};
        } catch(error) {
            console.log('[add public_api_clients]', error);
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async delete_public_api_clients(id: string)
    {
        try{
            const client = await this.prisma.publicapi_clients.findUnique({
                where: { id: id }
            })

            if (!client)
                throw new NotFoundException("Client Not Found");

            
            await this.prisma.publicapi_clients.delete({
                where: { id: id }
            });

            return {};
        } catch(error) {
            console.log('[delete public_api_clients]', error);
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }


    async resete_public_api_clients_token(id: string)
    {
        try{
            const client = await this.prisma.publicapi_clients.findUnique({
                where: {id: id }
            })

            if (!client)
                throw new NotFoundException('Client Not Found');

            const new_token = crypto.randomBytes(24).toString('hex');

            await this.prisma.publicapi_clients.update({
                where: { id: id },
                data: {
                    token: new_token
                }
            });

            try{
                await this.mailer.send_reset_public_api_token(client.email, new_token);
            }catch(err: any)
            {
                throw new BadGatewayException("Failed To Send The Token To The Client, Please Try Again Later");
            }

            return {};
        } catch(error) {
            console.log('[reset public_api_clients token]', error);
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }
}
