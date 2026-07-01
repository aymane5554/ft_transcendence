import { Controller, Get, Patch, Res, Param } from '@nestjs/common';
import type { Response } from 'express';
import { PrismaService } from 'src/prisma/prisma.service';

@Controller('internal')
export class InternalController {

    constructor(private prisma: PrismaService) { }
    
    
    @Get('unverified_products')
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

    @Patch('verifie_product/:id')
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
