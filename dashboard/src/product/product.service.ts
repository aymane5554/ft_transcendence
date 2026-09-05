import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { products_dto } from './DTO/product.dto';

@Injectable()
export class ProductService {

    constructor(private prisma: PrismaService) {}


    async search(query: string)
    {
        console.log(query);
        if (!query)
            return {
                success: true,
                data: {}
            }
        const results = await this.prisma.products.findMany({
            where: {
                name: {
                    contains: query,
                    mode: 'insensitive'
                }
            },
            take: 10
        })

        return {
            success: true,
            data: results
        }
    }

    async add_product(body: products_dto)
    {
        const insert = await this.prisma.products.create({
            data: body
        })

        return {
            success: true,
            data: insert
        }
    }
}
