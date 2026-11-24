import { BadRequestException, ConflictException, InternalServerErrorException, Injectable, HttpException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { getProductsParamsDto, verifyRejectProductDto, AddProductDto } from '../dto/products.dto'
import { Prisma } from '@prisma/client'
import { ProductsFiltersInterface } from '../interfaces/interfaces'
import { AnalyticsNotifierService } from './analytics.notifier.service'

@Injectable()
export class AdminProductsService {

    constructor(
        private prisma: PrismaService,
        private analyticsNotifier: AnalyticsNotifierService,
    ) {}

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
            await this.analyticsNotifier.notify()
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
                await this.analyticsNotifier.notify()
                return { message: 'Product rejected' }
            }
            await this.prisma.products.update({ where: { pr_id: dto.pr_id }, data: { verified: true } })
            await this.analyticsNotifier.notify()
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
			await this.analyticsNotifier.notify()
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
}
