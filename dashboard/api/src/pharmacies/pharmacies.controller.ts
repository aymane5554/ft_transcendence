import { Controller, Get, Res, Param } from '@nestjs/common';
import type { Response } from 'express';
import { PrismaService } from 'src/prisma/prisma.service';

@Controller('pharmacies')
export class PharmaciesController {

    constructor(private prisma: PrismaService) {}

    @Get()
    async getAllParhmacies()
    {
        const data = await this.prisma.pharmacies.findMany();

        return {
            statusCode: 200,
            data: data
        }
    }

    @Get('/:id')
    async GetPharmacybyId(@Res() res: Response, @Param('id') id: string)
    {
        const row = await this.prisma.pharmacies.findUnique({
            where: {ph_id: id}
        })

        if (!row)
        {
            return res.status(404).json({
                statusCode: 404,
                message: 'Pharmacy Not Found'
            })
        }

        return {
            statusCode: 200,
            data: row
        }
    }

    @Get('/city/:City')
    async getPharmaciesbycity(@Param('City') city: string)
    {
        const rows = await this.prisma.pharmacies.findMany({
            where: { city: city }
        })

        return {
            statusCode: 200,
            data: rows
        }
    }
}
