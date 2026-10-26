import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { products_dto, Products_query_dto } from './DTO/products.dto'
import { BadRequestException, NotFoundException } from '@nestjs/common';

@Injectable()
export class ProductsService {

    constructor(private readonly prisma: PrismaService) {}

    async getProduct(query: Products_query_dto)
    {
        const limit = query.limit ?? 15;
        const page = query.page ?? 1;
        const data = this.prisma.products.findMany({
            take: limit,
            skip: (page - 1) * limit
        })

        return data;
    }

    async getProductsByid(id: string)
    {
        const check = await this.prisma.products.findUnique({
            where: { pr_id: id },
        });
        if (!check)
            throw new NotFoundException('Product not found');
        const data = this.prisma.products.findUnique({
            where: {pr_id: id}
        });

        return data;
    }

    async addProduct(body: products_dto)
    {
         if (body.is_reimbursable && !body?.base_remboursement)
            throw new BadRequestException('Please provide the base rembourement');
        const insert = await this.prisma.products.create({
            data: body
        })

        return {
            success: true,
            data: insert
        }
    }
}
