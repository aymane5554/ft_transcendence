import { Injectable } from '@nestjs/common';
import { Prisma, guard_type } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { toMilitaryTime } from '../pharmacies_standard_hours/pharmacies_standard_hours.service';

export interface todayschedulepayload
{
    morning_open: string | null;
    morning_close: string | null;
    evening_open: string | null;
    evening_close: string | null;
}
export interface overview_data
{
    totalManaged: number;
    inStockCount: number;
    outOfStockCount: number;
    unreadMessages: number;
    isOnGuardToday: boolean;
    schedule: todayschedulepayload | null;
}

@Injectable()
export class OverviewService {

    constructor(private prisma: PrismaService) {}

    private getTodayDateOnly() : Date
    {
        return new Date(
            new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Casablanca' })
        );
    }



    async dashboardoverview(id: string, user_id: string) : Promise<overview_data>
    {
        const listedProductcount = await this.prisma.listed_products.count({
            where: {ph_id: id}
        })

        const listproduct_ofs_count = await this.prisma.listed_products.count({
            where: { ph_id: id, quantity: 0 }
        })

        const listproduct_ins_count = await this.prisma.listed_products.count({
            where: { ph_id: id, quantity: { gte: 1 } }
        })

        const unreadmessages = await this.prisma.messages.count({
            where: { receiver_id: user_id, is_read: false }
        })

        const todayDate = this.getTodayDateOnly();
        const currentHour = parseInt(
            new Date().toLocaleTimeString('en-US', {
                timeZone: 'Africa/Casablanca',
                hourCycle: 'h23',
                hour: '2-digit',
            }),
            10,
        ) % 24;

        const guardOr: Prisma.pharmacy_guardsWhereInput[] = [
            { guard_date: todayDate }
        ];
        if (currentHour < 6) {
            const yesterdayDate = new Date(todayDate);
            yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
            guardOr.push({ guard_date: yesterdayDate, type: guard_type.NUIT });
        }

        const guardduty = await this.prisma.pharmacy_guards.findFirst({
            where: { ph_id: id, OR: guardOr }
        })
        
        const guard_duty = !guardduty ? false : true;

        const today = todayDate.getUTCDay();
        const today_num = today >= 1 && today <= 5 ? today - 1 : -1;
        const schedule = today_num !== -1
            ? await this.prisma.pharmacy_standard_hours.findFirst({
                where: { ph_id: id, day_of_week: today_num },
                select:
                {
                    morning_open: true,
                    morning_close: true,
                    evening_open: true,
                    evening_close: true
                }
            })
            : null;

        const todayshedule = (schedule ? {
            ...schedule,
            morning_open: schedule.morning_open ? toMilitaryTime(schedule.morning_open) : schedule.morning_open,
            morning_close: schedule.morning_close ? toMilitaryTime(schedule.morning_close) : schedule.morning_close,
            evening_open: schedule.evening_open ? toMilitaryTime(schedule.evening_open) : schedule.evening_open,
            evening_close: schedule.evening_close ? toMilitaryTime(schedule.evening_close) : schedule.evening_close,
        } : null)


        return {
            totalManaged: listedProductcount,
            inStockCount: listproduct_ins_count,
            outOfStockCount: listproduct_ofs_count,
            unreadMessages: unreadmessages,
            isOnGuardToday: guard_duty,
            schedule: todayshedule
        }
    }
}
