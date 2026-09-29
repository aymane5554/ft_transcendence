import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface conversations {
    convId: string | null;
    senderId: string | null;
    name: string;
    initials: string;
    rawtime: Date | null;
    preview: string;
    unread: boolean;
}
export interface overview_data
{
    totalManaged: number;
    inStockCount: number;
    outOfStockCount: number;
    unreadMessages: number;
    conversations: conversations[];
    isOnGuardToday: boolean;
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
        //TODO profile status percentage
        //weekly hours, map, phone number, city, region

        return {
            totalManaged: listedProductcount,
            inStockCount: listproduct_ins_count,
            outOfStockCount: listproduct_ofs_count,
            unreadMessages: unreadmessages,
            conversations: conversations_array,
            isOnGuardToday: guard_duty
        }
    }
}
