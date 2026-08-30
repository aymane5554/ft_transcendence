import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class OverviewService {

    constructor(private prisma: PrismaService) {}

    private getTodayDateOnly() {
        const now = new Date();
        return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    }

    async dashboardoverview(id: string)
    {
        const listedProductcount = await this.prisma.listed_products.count({
            where: {ph_id: id}
        })

        const listproduct_ofs_count = await this.prisma.listed_products.count({
            where: { ph_id: id, quantity: 0 }
        })

        const unreadmessages = await this.prisma.messages.count({
            where: { receiver_id: id, is_read: false }
        })

        const messages = await this.prisma.messages.findMany({
            where: { receiver_id: id },
            take: 5,
            orderBy: { created_at: 'desc' }
        })

        const guardduty = await this.prisma.pharmacy_guards.findFirst({
            where: { ph_id: id, guard_date: this.getTodayDateOnly() }
        })

        const guard_duty = !guardduty ? 'no' : 'yes';

        //TODO profile status percentage
        //weekly hours, map, phone number, city, region

        

        return {
            success: true,
            data: {
                products_manged: listedProductcount,
                outofstock: listproduct_ofs_count,
                unread_messages: unreadmessages,
                messages,
                guard_duty
            }
        }
    }
}
