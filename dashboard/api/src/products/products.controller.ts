import { Controller, Get, Post, Patch, Res, Body, Param, Query } from '@nestjs/common';
import type { Response } from 'express';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateProductDto } from './DTO/products.dto';


@Controller('products')
export class ProductsController {

    constructor(private prisma: PrismaService) { }

    @Post()
    async add_product(@Body() body: CreateProductDto, @Res() res: Response)
    {
        const insert = await this.prisma.products.create({
            data: body
        })

        return res.status(201).json({
            statusCode: 201,
            message: 'created'
        })
    }
    
    @Get()
    async GetProducts(@Res() res: Response)
    {
        const rows = await this.prisma.products.findMany();

        return res.status(200).json({
            statusCode: 200,
            data: rows
        })
    }

    
    @Get('/:id')
    async GetProductsById(@Res() res: Response, @Param('id') id: string)
    {
        const row = await this.prisma.products.findUnique(
            {
                where: { pr_id: id }
            }
        );

        if (!row)
        {
            return res.status(404).json({
                statusCode: 404,
                message: 'Requested Product Not Found'
            })
        }

        return res.status(201).json({
            statusCode: 201,
            data: row
        })
    }

    @Get('unverified')
    async GetUnverifiedPrducts(@Res() res: Response)
    {
        const products = await this.prisma.products.findMany({
            where: { verified: false }
        });
        
        res.status(200).json({
            statusCode: 200,
            data: products
        });
    }

    @Patch('verifie/:id')
    async verifie_product(@Res() res: Response, @Param('id') id: string)
    {
        const ver = await this.prisma.products.update({
            where: { pr_id: id },
            data: { verified: true}
        });

        return res.status(204).json();
    }

    @Get('Table_Produt/:id')
    async Table_Product(@Res() res: Response, @Query('page') page: string, @Param('id') id: string)
    {
        const data =  await this.prisma.listed_products.findMany({
            where: { ph_id: id },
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
            const { products, ...rest } = item;
        
            return {
                ...rest,
                ...products
            }
        });

        return res.status(200).json({
            success: true,
            timestamp: new Date().toISOString(),
            data: flatobj
        });
    }
}
