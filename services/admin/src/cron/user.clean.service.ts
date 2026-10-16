import { PrismaService } from "../prisma/prisma.service"
import { Injectable, InternalServerErrorException } from "@nestjs/common"
import { Cron, CronExpression } from '@nestjs/schedule'

@Injectable()
export class UserCleanService {
    constructor( private prisma:PrismaService ) {}

    @Cron(CronExpression.EVERY_2_HOURS)
    async remove_expired_tokens() {
        try {
            this.prisma.users.deleteMany({
                where: {
                    delete_at: {
                        lt: new Date()
                    }
                }
            })
            await fetch( `${process.env.NEXT_PUBLIC_UPLOAD_URL}/delete-all-user-files`, {
                    method: "DELETE",
                    credentials: "include"
                },
            );
            console.log('users deleted')
        } catch(error) {
            console.log(error)
            throw new InternalServerErrorException('something went wrong, try again later') 
        }
    }
}
