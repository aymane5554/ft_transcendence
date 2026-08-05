import { Controller, Get, Res, Param } from '@nestjs/common';
import type { Response } from 'express';
import { PrismaService } from 'src/prisma/prisma.service';

@Controller('pharmacies_standard_hours')
export class PharmaciesStandardHoursController {
    constructor(private prisma: PrismaService) { }
    
    @Get('/working_hours/:id')
    async getPharmacyWorkingHours(@Param('id') ph_id: string)
    {
        const data = await this.prisma.pharmacy_standard_hours.findMany({
            where: { ph_id: ph_id }
        })

        return {
            statusCode: 200,
            data: data
        }
    }

    @Get('/working_hours/city/:city')
    async getWorkingHourByCity(@Param('city') city: string) {
        const data = await this.prisma.pharmacies.findMany({
            where: { city: city},
            select:
            {
                name: true,
                phone: true,
                city: true,
                pharmacy_standard_hours: {
                    select:
                    {
                        open_time: true,
                        close_time: true,
                        day_of_week: true
                    }
                }
            }
        });

        return {
            statusCode: 200,
            data: data
        }
    }

    @Get('/working_hours/day/:day')
    async GetWorkingHoursByDay(@Param('day') day: string)
    {
        const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];

        const data = await this.prisma.pharmacy_standard_hours.findMany({
            where: { day_of_week: days.indexOf(day.toLowerCase()) },
            select:
            {
                pharmacies: {
                    select: {
                        name: true,
                        phone: true,
                        longitude: true,
                        latitude: true,
                        region: true,
                        city: true
                    }
                },
                day_of_week: true,
                open_time: true,
                close_time: true
            }
        })

        return {
            statusCode: 200,
            data: data
        }
    }
}

