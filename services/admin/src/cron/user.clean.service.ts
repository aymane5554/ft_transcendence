import { PrismaService } from "../prisma/prisma.service"
import { Injectable } from "@nestjs/common"
import { Cron, CronExpression } from '@nestjs/schedule'

@Injectable()
export class UserCleanService {
    constructor( private prisma:PrismaService ) {}

    private async notifyAnalytics() {
        try {
            await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/analytics`, {
                method: 'POST',
                headers: { 'send-analytics-key': `${process.env.SEND_ANALYTICS_KEY}` }
            })
        } catch(error) {}
    }

    @Cron(CronExpression.EVERY_MINUTE)
    async deleteUsersCron() {
        try {
            const now = new Date()
            const users = await this.prisma.users.findMany({
                where: { delete_at: { lte: now } },
                select: { user_id: true }
            })
            if (!users.length)
                return
            const userIds = users.map((user) => (user.user_id))
            const response = await fetch( `${process.env.UPLOAD_URL_TRANS_NETWORK}/delete-all-user-files`, {
                    method: "POST",
                    headers: {
                        'content-type': 'application/json',
                        'delete-users-files-key': `${process.env.DELETE_USERS_FILES_KEY}`
                    },
                    body: JSON.stringify({ userIds })
                },
            )
            if (response.ok) {
                await this.prisma.users.deleteMany({
                    where: { delete_at: { lte: now } }
                })
                await this.notifyAnalytics()
            }
        } catch(error) {
            console.log('[USER CRON ERROR]', error)
        }
    }
}
