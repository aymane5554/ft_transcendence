import { BadRequestException, Injectable, InternalServerErrorException, StreamableFile } from '@nestjs/common'
import { WsException } from '@nestjs/websockets'
import { PrismaService } from '../prisma/prisma.service'
import { CitiesAnalyticsDto, DateRangeStockAnalyticsDto, ExportAnalyticsDto, RegionAnalyticsDto, UsersAnalyticsDto } from '../dto/analytics.dto'
import * as csv from 'fast-csv'
import { AnalyticsFiltersInterface } from '../interfaces/interfaces'


@Injectable()
export class AdminAnalyticsService {

    constructor(private prisma: PrismaService) {}

    private async getListedProductsWeekMonth(start: Date, end: Date, in_stock: boolean, verified: boolean) {
        const rows = await this.prisma.listed_products.findMany({ 
            where: { created_at: { gte: start, lt: end }, in_stock, products: { verified } },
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

    private async getListedProductsYear(start: Date, end: Date, in_stock: boolean, verified: boolean) {
        const rows = await this.prisma.listed_products.findMany({ 
            where: { created_at: { gte: start, lt: end }, in_stock, products: { verified } },
            select: { created_at: true }
        })

        const months: { key: string , label: string, total: number}[] = []
        for(let day = new Date(start.getFullYear(), start.getMonth(), 1); day < end; day.setMonth(day.getMonth() + 1)) {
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

    private async getListedProductsYears(start: Date, end: Date, in_stock: boolean, verified: boolean) {
        const rows = await this.prisma.listed_products.findMany({
            where: { created_at: { gte: start, lt: end }, in_stock, products: { verified } },
            select: { created_at: true }
        })

        const years: { key: string, label: string, total: number }[] = []
        for (let year = start.getFullYear(); year <= new Date(end.getTime() - 1).getFullYear(); year++) {
            years.push({
                key: `${year}`,
                label: `${year}`,
                total: 0
            })
        }
        for (const row of rows) {
            const yearEntry = years.find(y => y.key === `${row.created_at?.getFullYear()}`)
            if (yearEntry)
                yearEntry.total++
        }
        return years.map(({ label, total }) => ({ label, total }))
    }

    async getDateRangeStockAnalyticsService(dto: DateRangeStockAnalyticsDto) {
        try {
            if (!dto.startDate && !dto.endDate) {
                const now = new Date()
                const yearStart = new Date(now.getFullYear() - 1, now.getMonth() + 1)
                const yearEnd = new Date(now.getTime())
                const listedProductsStats = await this.getListedProductsYear(yearStart, yearEnd, dto.inStock, dto.verified)
                return { listedProductsStats }
            }
            const rawEnd = dto.endDate ? new Date(dto.endDate) : new Date()
            let rawStart: Date
            if (dto.startDate) {
                rawStart = new Date(dto.startDate)
            } else {
                const earliest = await this.prisma.listed_products.findFirst({
                    where: { in_stock: dto.inStock, products: { verified: dto.verified } },
                    orderBy: { created_at: 'asc' },
                    select: { created_at: true }
                })
                rawStart = earliest?.created_at ? new Date(earliest.created_at) : rawEnd
            }
            // test the end date only case
            const start = new Date(rawStart.getFullYear(), rawStart.getMonth(), rawStart.getDate(), 0, 0, 0, 0)
            const endDay = new Date(rawEnd.getFullYear(), rawEnd.getMonth(), rawEnd.getDate(), 0, 0, 0, 0)
            if (endDay < start)
                throw new WsException("The end date can't be before the start date")
            const end = new Date(rawEnd.getFullYear(), rawEnd.getMonth(), rawEnd.getDate() + 1, 0, 0, 0, 0)
            const oneMonthFromStart = new Date(start.getFullYear(), start.getMonth() + 1, start.getDate())
            const oneYearFromStart = new Date(start.getFullYear() + 1, start.getMonth(), start.getDate())
            let listedProductsStats: { label: string, total: number }[] = []
            if (endDay < oneMonthFromStart) {
                listedProductsStats = await this.getListedProductsWeekMonth(start, end, dto.inStock, dto.verified)
            } else if (endDay < oneYearFromStart) {
                listedProductsStats = await this.getListedProductsYear(start, end, dto.inStock, dto.verified)
            } else {
                listedProductsStats = await this.getListedProductsYears(start, end, dto.inStock, dto.verified)
            }
            return { listedProductsStats }
        } catch (error) {
            console.log('[GET DATE RANGE STOCK ANALYTICS ERROR]: ', error)
            if (error instanceof WsException)
                throw error
            throw new WsException('Something went wrong, try again later')
        }
    }

    async getUsersAnalyticsService(dto: UsersAnalyticsDto) {
        try {
            const start = dto.startDate ? new Date(dto.startDate) : undefined
            const end = dto.endDate ? new Date(dto.endDate) : undefined
            end?.setHours(23, 59, 59, 999)
            if (start && end && end < start)
                throw new WsException("The end date can't be before the start date")
            const totalSuperadmins = await this.prisma.users.count({
                where: {
                    role: 'superadmin',
                    delete_at: dto.active ? null : { not: null },
                    created_at: { gte: start, lte: end }
                }
            })
            const totalAdmins = await this.prisma.users.count({
                where: {
                    role: 'admin',
                    delete_at: dto.active ? null : { not: null },
                    created_at: { gte: start, lte: end }
                }
            })
            const totalClients = await this.prisma.users.count({
                where: {
                    role: 'client',
                    delete_at: dto.active ? null : { not: null },
                    created_at: { gte: start, lte: end }
                }
            })
            const totalPharmacies = await this.prisma.users.count({
                where: {
                    role: 'pharmacy',
                    delete_at: dto.active ? null : { not: null },
                    created_at: { gte: start, lte: end }
                }
            })
            return {
                superadmins: totalSuperadmins,
                admins: totalAdmins,
                clients: totalClients,
                pharmacies: totalPharmacies
            }
        } catch (error) {
            console.log('[GET USERS ANALYTICS ERROR]: ', error)
            if (error instanceof WsException)
                throw error
            throw new WsException('Something went wrong, try again later')
        }
    }

    async getRegionsAnalyticsService(dto: RegionAnalyticsDto) {
        try {
            const start = dto.startDate ? new Date(dto.startDate) : undefined
            const end = dto.endDate ? new Date(dto.endDate) : undefined
            end?.setHours(23, 59, 59, 999)
            if (start && end && end < start)
                throw new WsException("The end date can't be before the start date")
            const tmpRegions = await this.prisma.pharmacies.groupBy({
                by: ["region"],
                where: {
                    status: dto.status,
                    created_at: { gte: start, lte: end }
                },
                _count: { _all: true }
            })
            const regions = tmpRegions.map( r => ({ label: r.region, total: r._count._all }) ).sort((a, b) => b.total - a.total).slice(0, 5)
            return { regions }
        } catch (error) {
            console.log('[GET REGIONS ANALYTICS ERROR]: ', error)
            if (error instanceof WsException)
                throw error
            throw new WsException('Something went wrong, try again later')
        }
    }

    async getCitiesAnalyticsService(dto: CitiesAnalyticsDto) {
        try {
            const start = dto.startDate ? new Date(dto.startDate) : undefined
            const end = dto.endDate ? new Date(dto.endDate) : undefined
            end?.setHours(23, 59, 59, 999)
            if (start && end && end < start)
                throw new WsException("The end date can't be before the start date")
            const tmpCities = await this.prisma.pharmacies.groupBy({
                by: ["city"],
                where: {
                    status: dto.status,
                    region: dto.region,
                    created_at: { gte: start, lte: end }
                },
                _count: { _all: true }
            })
            const cities = tmpCities.map( c => ({ label: c.city, total: c._count._all }) )
            return { cities }
        } catch (error) {
            console.log('[GET CITIES ANALYTICS ERROR]: ', error)
            if (error instanceof WsException)
                throw error
            throw new WsException('Something went wrong, try again later')
        }
    }

    async getAnalyticsService({
        usersFilter = { active: true },
        productsFilter = { inStock: true, verified: true },
        regionsFilter = { status: 'accepted' },
        citiesFilter = { status: 'accepted', region: 'Tanger-Tetouan-Al Hoceima' }
    }: AnalyticsFiltersInterface = {}) {
        try {
            const now = new Date()
            const thisMonth = new Date(now.getFullYear(), now.getMonth())

            const generalStats = {
                totalUsers: await this.prisma.users.count(),
                usersThisMonth: await this.prisma.users.count({ where: { created_at: { gte: thisMonth } } }),
                totalAcceptedPharmacies: await this.prisma.pharmacies.count({ where: { status: 'accepted' } }),
                totalPendingPharmacies: await this.prisma.pharmacies.count({ where: { status: 'pending' } }),
            }
            const usersRolesStats = await this.getUsersAnalyticsService(usersFilter)
            const { listedProductsStats } = await this.getDateRangeStockAnalyticsService(productsFilter)
            const { regions } = await this.getRegionsAnalyticsService(regionsFilter)
            const { cities } = await this.getCitiesAnalyticsService(citiesFilter)

            return {
                generalStats,
                usersRolesStats,
                listedProductsStats,
                regions,
                cities
            }
        } catch (error) {
            console.log('[GET ANALYTICS ERROR]: ', error)
            throw new WsException('Something went wrong, try again later')
        }
    }

    async exportanaliticstocsv(dto: ExportAnalyticsDto) {
        const flag = (v?: string) => v !== 'false'
        const region = dto.citiesRegion ?? 'Tanger-Tetouan-Al Hoceima'

        try {
            const { generalStats } = await this.getAnalyticsService()
            const users = await this.getUsersAnalyticsService({
                startDate: dto.usersRolesStartDate, endDate: dto.usersRolesEndDate, active: flag(dto.usersRolesActive)
            })
            const { listedProductsStats } = await this.getDateRangeStockAnalyticsService({
                startDate: dto.productsStartDate, endDate: dto.productsEndDate,
                inStock: flag(dto.productsInStock), verified: flag(dto.productsVerified)
            })
            const { regions } = await this.getRegionsAnalyticsService({
                startDate: dto.regionsStartDate, endDate: dto.regionsEndDate, status: dto.regionsStatus ?? 'accepted'
            })
            const { cities } = await this.getCitiesAnalyticsService({
                startDate: dto.citiesStartDate, endDate: dto.citiesEndDate, status: dto.citiesStatus ?? 'accepted', region
            })

            const toRows = (section: string, data: Record<string, number>) =>
                Object.entries(data).map(([label, total]) => ({ section, label, total }))

            const rows = [
                ...toRows('general', generalStats),
                ...toRows('users', users),
                ...listedProductsStats.map(r => ({ section: 'listed_products', ...r })),
                ...regions.map(r => ({ section: 'regions', ...r })),
                ...cities.map(r => ({ section: `cities (${region})`, ...r })),
            ]

            return new StreamableFile(await csv.writeToBuffer(rows, { headers: true }), {
                type: 'text/csv',
                disposition: 'attachment; filename="analytics.csv"'
            })
        } catch (error) {
            if (error instanceof WsException) {
                const message = String(error.getError())
                if (message === 'Something went wrong, try again later')
                    throw new InternalServerErrorException(message)
                throw new BadRequestException(message)
            }
            throw error
        }
    }
}
