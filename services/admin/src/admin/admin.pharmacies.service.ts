import { BadRequestException, InternalServerErrorException, Injectable, HttpException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { MailService } from '../mail/mail.service'
import { getPharmaciesParamsDto, acceptRejectPharmacyDto } from '../dto/pharmacies.dto'
import { Prisma } from '@prisma/client'
import { PharmaciesFiltersInterface } from '../interfaces/interfaces'
import { AnalyticsNotifierService } from './analytics.notifier.service'
import { PharmacyAvatarService } from './pharmacy.avatar.service'

@Injectable()
export class AdminPharmaciesService {

    constructor(
        private prisma: PrismaService,
        private mailer: MailService,
        private analyticsNotifier: AnalyticsNotifierService,
        private avatars: PharmacyAvatarService,
    ) {}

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
                endDate.setHours(23, 59, 59, 999)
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

    async acceptRejectPharmacyService(dto: acceptRejectPharmacyDto, access_token: string) {
        try {
            dto.message = dto.message?.trim()
            const pharmacy = await this.prisma.pharmacies.findUnique({ where: { ph_id: dto.ph_id } })
            if (!pharmacy)
                throw new NotFoundException('Pharmacy not found')
            if (dto.status === 'rejected') {
                if (pharmacy.ph_avatar_id)
                    await this.avatars.deletePharmacyAvatar(pharmacy.ph_avatar_id, access_token)
                await this.prisma.pharmacies.delete({ where: { ph_id: dto.ph_id } })
                await this.mailer.sendRejectEmail(dto.email, dto.message)
				await this.analyticsNotifier.notify()
                return { message: 'Pharmacy rejected' }
            }
            await this.prisma.pharmacies.update({ where: { ph_id: dto.ph_id }, data: { status: dto.status } })
            await this.mailer.sendAcceptEmail(dto.email)
			await this.analyticsNotifier.notify()
            return { message: 'Pharmacy accepted' }
        } catch(error) {
            console.log('[REJECT ACCEPT PHARMACY ERROR]:', error)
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
                await this.avatars.deletePharmacyAvatar(pharmacy.ph_avatar_id, access_token)
            await this.prisma.pharmacies.delete({ where: { ph_id } })
			await this.analyticsNotifier.notify()
            return { message: 'Pharmacy deleted successfully' }
        } catch(error) {
            console.log('[DELETE PHARMACY ERROR]:', error)
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }
}
