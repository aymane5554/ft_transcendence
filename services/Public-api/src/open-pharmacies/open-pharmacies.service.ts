import { Injectable } from '@nestjs/common';
import { guard_type } from '@prisma/client';
import { IsMilitaryTime } from 'class-validator';
import { PrismaService } from 'src/prisma/prisma.service';
import { open_pharmacies_query_dto } from './DTO/open-pharmacies.dto';

@Injectable()
export class OpenPharmaciesService {

    constructor (private readonly prisma: PrismaService) {}

     async getpharmacies(query: open_pharmacies_query_dto)
    {
        const page = query.page || 1;
        const limit = query.limit || 15;
        const checkdayornight = (militarytime: string): boolean => {
            const hour = parseInt(militarytime.slice(0, 2), 10);
            if (hour >= 6 && hour < 20)
                return true;
            return false;
        }
        const formatTime = (time: string): Date => {
            return new Date(`1970-01-01T${time}:00.000Z`);
        };

        const current_date = new Date();

        const guard_date = new Date(
            current_date.toLocaleDateString('en-CA', { timeZone: 'Africa/Casablanca' })
        );

        const today = guard_date.getUTCDay();
        let todaynum = -1;

        const current_hour = current_date.toLocaleTimeString('en-US',{
            timeZone: 'Africa/Casablanca',
            hourCycle: 'h23',
            hour: '2-digit',
            minute: '2-digit'
        });

        const isDaytime = checkdayornight(current_hour);

        if ((today >= 1 && today <= 5))
            todaynum = today - 1;
        else
            todaynum = -1;

        const data = this.prisma.pharmacies.findMany({
            where: {
                status: 'accepted',
                OR: [
                    ...(todaynum !== -1 ? [{
                        pharmacy_standard_hours: {
                            some: {
                                day_of_week: todaynum,
                                OR: [
                                    { morning_open: { lte: formatTime(current_hour) },
                                        morning_close: { gte: formatTime(current_hour) } },
                                    { evening_open: { lte: formatTime(current_hour) },
                                        evening_close: { gte: formatTime(current_hour) } }
                                ]
                            }
                        }
                    }] : []),
                    {
                        pharmacy_guards: {
                            some: {
                                guard_date: guard_date,
                                OR: [
                                    { type: isDaytime ? guard_type.JOUR : guard_type.NUIT },
                                    { type: guard_type.HEURES }
                                ]
                            }
                        }
                    }
                ]
            },
            take: limit,
            skip: (page - 1) * limit,
            select: {
                ph_id: true,
                created_at: true,
                name: true,
                phone: true,
                latitude: true,
                longitude: true,
                city: true,
                region: true,
            }
        });

        return data;
    }

    //adding check using guard day &&
    async getpharmaciesbycity(city: string, query: open_pharmacies_query_dto)
    {
        const page = query.page || 1;
        const limit = query.limit || 15;
        const checkdayornight = (militarytime: string): boolean => {
            const hour = parseInt(militarytime.slice(0, 2), 10);
            if (hour >= 6 && hour < 20)
                return true;
            return false;
        }
        const formatTime = (time: string): Date => {
            return new Date(`1970-01-01T${time}:00.000Z`);
        };

        const current_date = new Date();

        const guard_date = new Date(
            current_date.toLocaleDateString('en-CA', { timeZone: 'Africa/Casablanca' })
        );

        const today = guard_date.getUTCDay();
        let todaynum = -1;

        const current_hour = current_date.toLocaleTimeString('en-US',{
            timeZone: 'Africa/Casablanca',
            hourCycle: 'h23',
            hour: '2-digit',
            minute: '2-digit'
        });

        const isDaytime = checkdayornight(current_hour);

        if ((today >= 1 && today <= 5))
            todaynum = today - 1;
        else
            todaynum = -1;

        const data = this.prisma.pharmacies.findMany({
            where: {
                city,
                status: 'accepted',
                OR: [
                    ...(todaynum !== -1 ? [{
                        pharmacy_standard_hours: {
                            some: {
                                day_of_week: todaynum,
                                OR: [
                                    { morning_open: { lte: formatTime(current_hour) },
                                        morning_close: { gte: formatTime(current_hour) } },
                                    { evening_open: { lte: formatTime(current_hour) },
                                        evening_close: { gte: formatTime(current_hour) } }
                                ]
                            }
                        }
                    }] : []),
                    {
                        pharmacy_guards: {
                            some: {
                                guard_date: guard_date,
                                OR: [
                                    { type: isDaytime ? guard_type.JOUR : guard_type.NUIT },
                                    { type: guard_type.HEURES }
                                ]
                            }
                        }
                    }
                ]
            },
            take: limit,
            skip: (page - 1) * limit,
            select: {
                ph_id: true,
                created_at: true,
                name: true,
                phone: true,
                latitude: true,
                longitude: true,
                city: true,
                region: true,
            }
        });

        return data;
    }

    async getpharmaciesbyregion(region: string, query: open_pharmacies_query_dto)
    {
        const page = query.page || 1;
        const limit = query.limit || 15;
        const checkdayornight = (militarytime: string): boolean => {
            const hour = parseInt(militarytime.slice(0, 2), 10);
            if (hour >= 6 && hour < 20)
                return true;
            return false;
        }
        const formatTime = (time: string): Date => {
            return new Date(`1970-01-01T${time}:00.000Z`);
        };

        const current_date = new Date();

        const guard_date = new Date(
            current_date.toLocaleDateString('en-CA', { timeZone: 'Africa/Casablanca' })
        );

        const today = guard_date.getUTCDay();
        let todaynum = -1;

        const current_hour = current_date.toLocaleTimeString('en-US',{
            timeZone: 'Africa/Casablanca',
            hourCycle: 'h23',
            hour: '2-digit',
            minute: '2-digit'
        });

        const isDaytime = checkdayornight(current_hour);

        if ((today >= 1 && today <= 5))
            todaynum = today - 1;
        else
            todaynum = -1;

        const data = this.prisma.pharmacies.findMany({
            where: {
                region,
                status: 'accepted',
                OR: [
                    ...(todaynum !== -1 ? [{
                        pharmacy_standard_hours: {
                            some: {
                                day_of_week: todaynum,
                                OR: [
                                    { morning_open: { lte: formatTime(current_hour) },
                                        morning_close: { gte: formatTime(current_hour) } },
                                    { evening_open: { lte: formatTime(current_hour) },
                                        evening_close: { gte: formatTime(current_hour) } }
                                ]
                            }
                        }
                    }] : []),
                    {
                        pharmacy_guards: {
                            some: {
                                guard_date: guard_date,
                                OR: [
                                    { type: isDaytime ? guard_type.JOUR : guard_type.NUIT },
                                    { type: guard_type.HEURES }
                                ]
                            }
                        }
                    }
                ]
            },
            take: limit,
            skip: (page - 1) * limit,
            select: {
                ph_id: true,
                created_at: true,
                name: true,
                phone: true,
                latitude: true,
                longitude: true,
                city: true,
                region: true,
            }
        });

        return data;
    }
}
