import { Controller, Get, Post, Res, Body, Param } from '@nestjs/common';
import type { Response } from 'express';
import { PrismaService } from 'src/prisma/prisma.service';
import { list_product_dto } from './listed_products/DTO/list_product.dto'
import { CreateProductDto } from './listed_products/DTO/products.dto';

@Controller('dashboard')
export class DashboardController{

    constructor(private prisma: PrismaService) { }
    
    @Get ()
    findAll(): string
    {
        return 'this a dashboard test';
    }

    @Post('/products')
    async add_product(@Body() body: CreateProductDto, @Res() res: Response)
    {
        try {
            const insert = await this.prisma.products.create({
                data: body
            })

            return res.status(201).json({
                succes: true,
                message: 'created'
            })
        } catch (err: any)
        {
            return res.status(500).json({
                succes: false,
                message: 'Internal Server Error'
            })
        }
    }

    @Get('/products')
    async GetProducts(@Res() res: Response)
    {
        try {
            const rows = await this.prisma.products.findMany();

            return res.status(201).json({
                succes: true,
                data: rows
            })
        } catch (err: any)
        {
            console.error(err.message);
            return res.status(500).json({
                succes: false,
                message: 'Internal Server Error'
            })
        }
    }

    @Get('/listed_products')
    async GetListedProducts(@Res() res: Response)
    {
        try {
            const rows = await this.prisma.listed_products.findMany();

            return res.status(201).json({
                succes: true,
                data: rows
            })
        } catch (err: any)
        {
            console.error(err.message);
            return res.status(500).json({
                succes: false,
                message: 'Internal Server Error'
            })
        }
    }

    @Get('/products/:id')
    async GetProductsById(@Res() res: Response, @Param('id') id: string)
    {
        try {
            const rows = await this.prisma.products.findUnique(
                {
                    where: { pr_id: id }
                }
            );

            return res.status(201).json({
                succes: true,
                data: rows
            })
        } catch (err: any)
        {
            console.error(err.message);
            return res.status(500).json({
                succes: false,
                message: 'Internal Server Error'
            })
        }
    }

    @Get('/listed_products/:id')
    async GetListedProductsById(@Res() res: Response, @Param('id') id: string)
    {
        try {
            const rows = await this.prisma.listed_products.findUnique({
                where: { id }
            });

            return res.status(201).json({
                succes: true,
                data: rows
            })
        } catch (err: any)
        {
            console.error(err.message);
            return res.status(500).json({
                succes: false,
                message: 'Internal Server Error'
            })
        }
    }

    @Post('/list_products')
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
                return res.status(404).json({
                    succes: false,
                    message: 'Pharmacie or Product is Not Found',
                    product: !!product,
                    pharmacy: !!ph
                });
            
            //in case of duplication status code 500 is thrown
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
            console.error(err.message);
            return res.status(500).json({
                succes: false,
                message: 'Internal Server Error'
            });
        }
    }
}
