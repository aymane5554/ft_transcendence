import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { workingHoursWeek_dto } from './DTO/psh.dto';
import e from 'express';

@Injectable()
export class PharmaciesStandardHoursService {
    constructor(private prisma: PrismaService) { }
    
    async getPharmacyWorkingHours(ph_id: string)
    {
        const data = await this.prisma.pharmacy_standard_hours.findMany({
            where: { ph_id: ph_id }
        })

        if (!data)
            throw new NotFoundException("the pharmacy didn't setup the working hours");
        
        return {
            succes: true,
            data: data
        }
    }

    async addPharmacyWorkingHours(id: string, week: workingHoursWeek_dto)
    {
        this.prisma.$transaction(
            week.days.map((e) => 
                this.prisma.pharmacy_standard_hours.upsert({
                    where:
                    {
                        ph_id_day_of_week: {
                            ph_id: id,
                            day_of_week: e.day
                        },
                    },
                    create: {
                        ph_id: id,
                        day_of_week: e.day,
                        morning_open: e.morning_open,
                        morning_close: e.morning_close,
                        evening_open: e.evening_open,
                        evening_close: e.evening_close
                    },
                    update: {
                        morning_open: e.morning_open,
                        morning_close: e.morning_close,
                        evening_open: e.evening_open,
                        evening_close: e.evening_close
                    }
                })
            )
        )

        return {
            success: true,
            data: {}
        }
    }
}
