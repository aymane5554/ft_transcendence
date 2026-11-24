import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { workingHoursWeek_dto } from './DTO/psh.dto';
import { Prisma, guard_type, pharmacy_standard_hours } from '@prisma/client';

export interface formated_pharmacy_standard_hours
{
    day: number;
    morning_open: string | null;
    morning_close: string | null;
    evening_open: string | null;
    evening_close: string | null;
}

export function toMilitaryTime(date: Date | null | undefined): string | null {
    if (!date) return null;

    const hours = date.getUTCHours().toString().padStart(2, "0");
    const minutes = date.getUTCMinutes().toString().padStart(2, "0");

    return `${hours}:${minutes}`;
}

const checkdayornight = (militarytime: string): boolean => {
    const hour = parseInt(militarytime.slice(0, 2), 10);
    if (hour >= 6 && hour < 20)
        return true;
    return false;
}
@Injectable()
export class PharmaciesStandardHoursService {
    constructor(private prisma: PrismaService){ }
    
    async getPharmacyWorkingHours(ph_id: string): Promise<formated_pharmacy_standard_hours[] | []> 
    {

        const data = await this.prisma.pharmacy_standard_hours.findMany({
            where: { ph_id: ph_id },
            orderBy: { day_of_week: 'asc'}
        });

        if (!data.length)
            return [];

        const formatedData = data.map((hours) => ({
            day: hours.day_of_week,
            morning_open: toMilitaryTime(hours.morning_open),
            morning_close: toMilitaryTime(hours.morning_close),
            evening_open: toMilitaryTime(hours.evening_open),
            evening_close: toMilitaryTime(hours.evening_close),
        }));
        
        return formatedData;
    }

    async UpsertPharmacyWorkingHours(id: string, week: workingHoursWeek_dto) : Promise<pharmacy_standard_hours[]>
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

        return result;
    }

    private getCasablancaTimeContext()
    {
        const current_date = new Date();

        const guard_date = new Date(
            current_date.toLocaleDateString('en-CA', { timeZone: 'Africa/Casablanca' })
        );

        const today = guard_date.getUTCDay();
        const todaynum = (today >= 1 && today <= 5) ? today - 1 : -1;

        const raw_hour = current_date.toLocaleTimeString('en-US', {
            timeZone: 'Africa/Casablanca',
            hourCycle: 'h23',
            hour: '2-digit',
            minute: '2-digit'
        });
        const current_hour = raw_hour.startsWith('24:') ? `00:${raw_hour.slice(3)}` : raw_hour;
        const hour = parseInt(current_hour.slice(0, 2), 10);
        const isDaytime = checkdayornight(current_hour);

        const night_guard_date = new Date(guard_date);
        if (hour < 6)
            night_guard_date.setUTCDate(night_guard_date.getUTCDate() - 1);

        const activeGuardWhere: Prisma.pharmacy_guardsWhereInput = isDaytime
            ? {
                guard_date,
                OR: [
                    { type: guard_type.JOUR },
                    { type: guard_type.HEURES }
                ]
            }
            : {
                OR: [
                    { guard_date: night_guard_date, type: guard_type.NUIT },
                    { guard_date, type: guard_type.HEURES }
                ]
            };

        return {
            guard_date,
            todaynum,
            current_time: new Date(`1970-01-01T${current_hour}:00.000Z`),
            isDaytime,
            activeGuardWhere
        };
    }

    async todayworkinghours(id: string)
    {
        if (!id)
            throw new BadRequestException("Not Vliad UUID");
        
        const pharmacy = await this.prisma.pharmacies.findUnique({
            where: { ph_id: id }
        })

        if (!pharmacy)
            throw new NotFoundException("Pharmacy Not Found");

        if (pharmacy.status !== 'accepted')
            throw new BadRequestException("The Pharmacy Status is still pending");

        const { todaynum, current_time, isDaytime, activeGuardWhere } = this.getCasablancaTimeContext();

        if (todaynum !== -1)
        {
            const schedule = await this.prisma.pharmacy_standard_hours.findFirst({
                where: { ph_id: id, day_of_week: todaynum },
                select:
                {
                    morning_open: true,
                    morning_close: true,
                    evening_open: true,
                    evening_close: true
                }
            });

            const isWithinStandardHours = Boolean(
                schedule && (
                    (schedule.morning_open && schedule.morning_close &&
                        schedule.morning_open <= current_time && schedule.morning_close >= current_time) ||
                    (schedule.evening_open && schedule.evening_close &&
                        schedule.evening_open <= current_time && schedule.evening_close >= current_time)
                )
            );

            if (schedule && (isDaytime || isWithinStandardHours))
            {
                const todayshedule = {
                    ...schedule,
                    morning_open: schedule.morning_open ? toMilitaryTime(schedule.morning_open) : schedule.morning_open,
                    morning_close: schedule.morning_close ? toMilitaryTime(schedule.morning_close) : schedule.morning_close,
                    evening_open: schedule.evening_open ? toMilitaryTime(schedule.evening_open) : schedule.evening_open,
                    evening_close: schedule.evening_close ? toMilitaryTime(schedule.evening_close) : schedule.evening_close,
                };
    
    
                return {todayshedule};
            }

        }

        const guard = await this.prisma.pharmacy_guards.findFirst({
            where: {
                ph_id: id,
                ...activeGuardWhere
            },
            select: {
                guard_date: true,
                type: true
            }
        })

        return {guard};
    }

    async openpharmaciesnow(city: string)
    {
        const { todaynum, current_time, activeGuardWhere } = this.getCasablancaTimeContext();

        const data = await this.prisma.pharmacies.findMany({
            where: {
                city: { equals: city, mode: 'insensitive' },
                status: 'accepted',
                OR: [
                    ...(todaynum !== -1 ? [{
                        pharmacy_standard_hours: {
                            some: {
                                day_of_week: todaynum,
                                OR: [
                                    { morning_open: { lte: current_time },
                                        morning_close: { gte: current_time } },
                                    { evening_open: { lte: current_time },
                                        evening_close: { gte: current_time } }
                                ]
                            }
                        }
                    }] : []),
                    {
                        pharmacy_guards: {
                            some: activeGuardWhere
                        }
                    }
                ]
            },
            select: {
                ph_id: true,
                created_at: true,
                name: true,
                phone: true,
                latitude: true,
                longitude: true,
                city: true,
                region: true,
                pharmacy_standard_hours: {
                    where: { day_of_week: todaynum },
                    select:
                    {
                        morning_open: true,
                        morning_close: true,
                        evening_open: true,
                        evening_close: true
                    }
                },
                pharmacy_guards: {
                    where: activeGuardWhere,
                    select: {
                        guard_date: true,
                        type: true,
                    }
                }
            }
        });

        const formatted = data.map((d) => ({
            ...d,
            pharmacy_standard_hours: d.pharmacy_standard_hours.map(p => ({
                morning_open: p.morning_open ? toMilitaryTime(p.morning_open) : null,
                morning_close: p.morning_close ? toMilitaryTime(p.morning_close) : null,
                evening_open: p.evening_open ? toMilitaryTime(p.evening_open) : null,
                evening_close: p.evening_close ? toMilitaryTime(p.evening_close) : null
            }))
        }))

        return {
            data: formatted
        };
    }
}
