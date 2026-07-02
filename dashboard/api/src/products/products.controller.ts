import { Controller, Get, Post, Patch, Res, Body, Param } from '@nestjs/common';
import type { Response } from 'express';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateProductDto } from './DTO/products.dto';


@Controller('products')
export class ProductsController {

    constructor(private prisma: PrismaService) { }

    @Post()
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
    
    @Get()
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

    
    @Get('/:id')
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

    @Get('unverified')
    async GetUnverifiedPrducts(@Res() res: Response)
    {
        try {
            const products = await this.prisma.products.findMany({
                where: { verified: false }
            });
            
            res.status(200).json({
                success: false,
                data: products
            });
        } catch (err: any) {
            return res.status(500).json({
                succes: false,
                message: 'Internal Server Error'
            })
        }
    }

    @Patch('verifie/:id')
    async verifie_product(@Res() res: Response, @Param('id') id: string)
    {
        try {
            const ver = await this.prisma.products.update({
                where: { pr_id: id },
                data: { verified: true}
            });

            res.status(204).json();
        } catch (err: any) {
            return res.status(500).json({
                succes: false,
                message: 'Internal Server Error'
            })
        }
    }
}
