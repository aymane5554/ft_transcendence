import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { workingHoursWeek_dto } from './DTO/psh.dto';
import { pharmacy_standard_hours } from '@prisma/client';

export interface formated_pharmacy_standard_hours
{
    day: number;
    morning_open: string | null;
    morning_close: string | null;
    evening_open: string | null;
    evening_close: string | null;
}

@Injectable()
export class PharmaciesStandardHoursService {
    constructor(private prisma: PrismaService){ }
    
    async getPharmacyWorkingHours(ph_id: string): Promise<{ success: boolean; data: formated_pharmacy_standard_hours[] }> 
    {

        function toMilitaryTime(date: Date | null): string | null {
            if (!date) return null;

            const hours = date.getUTCHours().toString().padStart(2, "0");
            const minutes = date.getUTCMinutes().toString().padStart(2, "0");

            return `${hours}:${minutes}`;
        }


        const data = await this.prisma.pharmacy_standard_hours.findMany({
            where: { ph_id: ph_id },
            orderBy: { day_of_week: 'asc'}
        });

        if (!data)
            throw new NotFoundException("the pharmacy didn't setup the working hours");

        const formatedData = data.map<formated_pharmacy_standard_hours>((hours) => ({
            day: hours.day_of_week,
            morning_open: toMilitaryTime(hours.morning_open),
            morning_close: toMilitaryTime(hours.morning_close),
            evening_open: toMilitaryTime(hours.evening_open),
            evening_close: toMilitaryTime(hours.evening_close),
        }));
        
        return {
            success: true,
            data: formatedData
        }
    }

    async UpsertPharmacyWorkingHours(id: string, week: workingHoursWeek_dto) : Promise<{ success: boolean; data: pharmacy_standard_hours[] }>
    {
        const formatTime = (time: string): Date => {
            return new Date(`1970-01-01T${time}:00.000Z`);
        };

        const dayNames = [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
        ];

        const validate_hours = (open: string, close: string,  label: string, day: number) => {
            if (formatTime(open) >= formatTime(close))
                 throw new BadRequestException(`${dayNames[day]}: ${label} open time must be before close time.`);
        }

        const pharmacy = await this.prisma.pharmacies.findUnique({
            where: { ph_id: id }
        })

        if (!pharmacy)
            throw new NotFoundException("pharmacy doesn't exist");

        const days = week.days.map((day) => {
            validate_hours(day.morning_open, day.morning_close, 'Morning', day.day);
            validate_hours(day.evening_open, day.evening_close, 'Morning', day.day);

            return day.day
        });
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
