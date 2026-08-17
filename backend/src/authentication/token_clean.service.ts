import { PrismaService } from "../prisma/prisma.service"
import { Injectable, InternalServerErrorException } from "@nestjs/common"
import { Cron, CronExpression } from '@nestjs/schedule'

@Injectable()

export class TokenCleanService {
    constructor( private prisma:PrismaService ) {}

    @Cron(CronExpression.EVERY_DAY_AT_11PM)
    async remove_expired_tokens() {
        try {
            this.prisma.blacklisted_tokens.deleteMany({
                where: {
                    expires_at: {
                        lt: new Date()
                    }
                }
            })
        } catch(error) {
            console.log(error)
            throw new InternalServerErrorException('something went wrong, try again later') 
        }
    }
}
