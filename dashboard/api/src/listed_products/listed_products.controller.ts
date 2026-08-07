import { Controller, Get, Post, Res, Body, Param, Query, ConflictException, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import type { Response } from 'express';
import { PrismaService } from 'src/prisma/prisma.service';
import { list_product_dto, table_product_query__dto } from '../listed_products/DTO/list_product.dto'

@Controller('listed_products')
export class ListedProductsController {

    constructor(private prisma: PrismaService) { }

    @Post()
    async list_products(@Body() lproduct: list_product_dto, @Res() res: Response)
    {
        try {
            const product_id = lproduct.product_id;
            const pha_id = lproduct.ph_id;
            
            const product = await this.prisma.products.findUnique({
                where: { pr_id: product_id }
            });

            const ph = await this.prisma.pharmacies.findUnique({
                where: { ph_id: pha_id }
            });

            if (!product || !ph)
                throw new NotFoundException('Pharmacie or Product is Not Found');
            
            const insert = await this.prisma.listed_products.create({
                data: {
                    ph_id: pha_id,
                    pr_id: product_id,
                }
            });

            return res.status(201).json({
                succes: true,
                message: 'created'
            })
    
        } catch (err: any) {
            if (err.code == 'P2002')
                throw new ConflictException('Product already listed');
            throw new InternalServerErrorException();
        }
    }

    @Get()
    async GetListedProducts(@Res() res: Response)
    {
        const rows = await this.prisma.listed_products.findMany();

        return res.status(200).json({
            succes: true,
            data: rows
        })
    }

    //TODO add auth middlewire
    @Get('Table_Produt/:id')
    async Table_Product(@Res() res: Response, @Query() query: table_product_query__dto, @Param('id') id: string)
    {
        const data =  await this.prisma.listed_products.findMany({
            where: { ph_id: id },
            take: query.limit,
            skip: (query.page - 1) * query.limit,
            select: {
                id: true,
                products: {
                    select: {
                        name: true,
                        form: true,
                        dosage: true,
                        category: true,
                        ppm_price: true
                    } 
                },
                in_stock: true,
                quantity: true,
            }
        })

        const flatobj = data.map(item => {
            const { products, quantity, ...rest } = item;
            
            const squantity = quantity ?? 0;

            let statusVariant = 'danger';
            let status = 'OUT OF STOCK';
            

            if (squantity > 10)
            {
                statusVariant = 'success';
                status = 'IN STOCK';
            }
            else if (squantity <= 10 && squantity > 0)
            {
                statusVariant = 'neutral';
                status = 'LOW STOCK';
            }


            return {
                ...rest,
                statusVariant,
                status,
                ...products
            }
        });

        return res.status(200).json({
            success: true,
            timestamp: new Date().toISOString(),
            data: flatobj
        });
    }

    // @Patch('/:id')

}