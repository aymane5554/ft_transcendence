import { PrismaService } from "../prisma/prisma.service"
import { Injectable, InternalServerErrorException } from "@nestjs/common"
import { Cron, CronExpression } from '@nestjs/schedule'

@Injectable()

export class TokenCleanService {
    constructor( private prisma:PrismaService ) {}

    @Cron(CronExpression.EVERY_2_HOURS)
    async remove_expired_tokens() {
        try {
            this.prisma.blacklisted_tokens.deleteMany({
                where: {
                    expires_at: {
                        lt: new Date()
                    }
                }
            })
            console.log('tokens cleared')
        } catch(error) {
            console.log(error)
            throw new InternalServerErrorException('something went wrong, try again later') 
        }
    }
}
