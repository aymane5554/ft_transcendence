import { PrismaService } from "../prisma/prisma.service"
import { Injectable } from "@nestjs/common"
import { Cron, CronExpression } from '@nestjs/schedule'

@Injectable()
export class TokenCleanService {
    constructor( private prisma:PrismaService ) {}

    @Cron(CronExpression.EVERY_MINUTE)
    async removeTokensCron() {
        try {
            await this.prisma.blacklisted_tokens.deleteMany({
                where: { expires_at: { lte: new Date() } }
            })
        } catch(error) {
            console.log(error) 
        }
    }
}