import { PrismaService } from "../prisma/prisma.service"
import { Injectable, InternalServerErrorException } from "@nestjs/common"
import { Cron, CronExpression } from '@nestjs/schedule'

@Injectable()
export class TokenCleanService {
    constructor( private prisma:PrismaService ) {}

    @Cron(CronExpression.EVERY_10_SECONDS)
    async removeTokensCron() {
        try {
            const { count } = await this.prisma.blacklisted_tokens.deleteMany({
                where: {
                    expires_at: {
                        lte: new Date()
                    }
                }
            })
            if (count > 0)
                console.log(`${count} tokens are removed`)
        } catch(error) {
            console.log(error)
            throw new InternalServerErrorException('something went wrong, try again later') 
        }
    }
}