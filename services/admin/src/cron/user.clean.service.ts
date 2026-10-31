import { PrismaService } from "../prisma/prisma.service"
import { Injectable, InternalServerErrorException } from "@nestjs/common"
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

    @Cron(CronExpression.EVERY_10_SECONDS)
    async deleteUsersCron() {
        try {
            const { count } = await this.prisma.users.deleteMany({
                where: {
                    delete_at: {
                        lte: new Date()
                    }
                }
            })
            if (count > 0) {
                console.log(process.env.NEXT_PUBLIC_UPLOAD_URL)
                const response = await fetch( `${process.env.NEXT_PUBLIC_UPLOAD_CONTAINER_URL}/delete-all-user-files`, {
                        method: "DELETE",
                        credentials: "include"
                    },
                );
                const data = await response.json()
                console.log(data.detail)
                console.log('users deleted')
                await this.notifyAnalytics()
            }
        } catch(error) {
            console.log('[USER CRON ERROR]', error)
            throw new InternalServerErrorException('something went wrong, try again later') 
        }
    }
}
