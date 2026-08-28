import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { pharmacies_standard_hours, workingHoursWeek_dto } from './DTO/psh.dto';
import { pharmacy_standard_hours } from '@prisma/client';

@Injectable()
export class PharmaciesStandardHoursService {
    constructor(private prisma: PrismaService){ }
    
    async getPharmacyWorkingHours(ph_id: string): Promise<{ success: boolean;  data: pharmacy_standard_hours[] }> 
    {
        const data = await this.prisma.pharmacy_standard_hours.findMany({
            where: { ph_id: ph_id }
        })

        if (!data)
            throw new NotFoundException("the pharmacy didn't setup the working hours");
        
        return {
            success: true,
            data: data
        }
    }

    async UpsertPharmacyWorkingHours(id: string, week: workingHoursWeek_dto) : Promise<{ success: boolean; data: pharmacy_standard_hours[] }>
    {
        const formatTime = (time: string | null | undefined): Date | null => {
        if (!time) return null;
            return new Date(`1970-01-01T${time}:00.000Z`);
        };

        const pharmacy = await this.prisma.pharmacies.findUnique({
            where: { ph_id: id }
        })

        if (!pharmacy)
            throw new NotFoundException("pharmacy doesn't exist");

        const days = week.days.map((e) => e.day);
        if (new Set(days).size !== days.length) {
            throw new BadRequestException('Duplicate day_of_week entries in payload.');
        }

        for (const day of week.days) {
            const morning = Boolean(day.morning_open) !== Boolean(day.morning_close);
            const evening = Boolean(day.evening_open) !== Boolean(day.evening_close);
            if (morning || evening) {
                throw new BadRequestException(
                    `Day ${day.day}: open/close times must be provided together.`,
                );
            }
        }

        const result = await this.prisma.$transaction(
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
                        morning_open: formatTime(e.morning_open),
                        morning_close: formatTime(e.morning_close),
                        evening_open: formatTime(e.evening_open),
                        evening_close: formatTime(e.evening_close)
                    },
                    update: {
                        morning_open: formatTime(e.morning_open),
                        morning_close: formatTime(e.morning_close),
                        evening_open: formatTime(e.evening_open),
                        evening_close: formatTime(e.evening_close)
                    }
                })
            )
        )

        return {
            success: true,
            data: result
        }
    }
}
