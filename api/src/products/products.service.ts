import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { Products_query_dto } from './DTO/products.dto'

@Injectable()
export class ProductsService {

    constructor(private readonly prisma: PrismaService) {}

    async getProduct(query: Products_query_dto)
    {
        const limit = query.limit ?? 15;
        const page = query.page ?? 1;
        const data = this.prisma.products.findMany({
            take: limit,
            skip: (page - 1) + limit
        })

        return data;
    }

    async getProductsByid(id: string)
    {
        const data = this.prisma.products.findUnique({
            where: {pr_id: id}
        });

        return data;
    }
}
