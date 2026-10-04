import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { pharmacy_standard_hoursPayload } from '@prisma/client';
import { toMilitaryTime } from '../pharmacies_standard_hours/pharmacies_standard_hours.service';

export interface conversations {
    convId: string | null;
    senderId: string | null;
    name: string;
    initials: string;
    rawtime: Date | null;
    preview: string;
    unread: boolean;
}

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
    conversations: conversations[];
    isOnGuardToday: boolean;
    schedule: todayschedulepayload | null;
}

@Injectable()
export class OverviewService {

    constructor(private prisma: PrismaService) {}

    private getTodayDateOnly() : Date
    {
        const now = new Date();
        return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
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

        
        const guardduty = await this.prisma.pharmacy_guards.findFirst({
            where: { ph_id: id, guard_date: this.getTodayDateOnly() }
        })
        
        const guard_duty = !guardduty ? false : true;
        
        const messages = await this.prisma.messages.findMany({
            where: { receiver_id: user_id },
            distinct: ['conv_id'],
            orderBy: { created_at: 'desc' },
            take: 5,
            include: {
                users_messages_sender_idTousers: {
                    select: {
                        first_name: true,
                        last_name: true,
                    }
                }
            }
        });

        const today_num = new Date().getDay() - 1;
        const schedule = await this.prisma.pharmacy_standard_hours.findFirst({
            where: { ph_id: id, day_of_week: today_num },
            select:
            {
                morning_open: true,
                morning_close: true,
                evening_open: true,
                evening_close: true
            }
        });

        const todayshedule = (schedule ? {
            ...schedule,
            morning_open: schedule.morning_open ? toMilitaryTime(schedule.morning_open) : schedule.morning_open,
            morning_close: schedule.morning_close ? toMilitaryTime(schedule.morning_close) : schedule.morning_close,
            evening_open: schedule.evening_open ? toMilitaryTime(schedule.evening_open) : schedule.evening_open,
            evening_close: schedule.evening_close ? toMilitaryTime(schedule.evening_close) : schedule.evening_close,
        } : null)

        let conversations_array = messages.map( message => {
            const firstName = message.users_messages_sender_idTousers?.first_name ?? '';
            const lastName = message.users_messages_sender_idTousers?.last_name ?? '';
            const initials = `${firstName[0].toUpperCase()}${lastName[0].toUpperCase()}` || `??`;

            return {
                convId: message.conv_id,
                senderId: message.sender_id,
                name: `${firstName} ${lastName}`.trim() || 'Unknown',
                initials: initials,
                rawtime: message.created_at,
                preview: message.msg,
                unread: !message.is_read,
            }; 
        });

        return {
            totalManaged: listedProductcount,
            inStockCount: listproduct_ins_count,
            outOfStockCount: listproduct_ofs_count,
            unreadMessages: unreadmessages,
            conversations: conversations_array,
            isOnGuardToday: guard_duty,
            schedule: todayshedule
        }
    }
}
