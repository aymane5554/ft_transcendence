import { BadRequestException, UnauthorizedException, InternalServerErrorException, Injectable, HttpException, ConflictException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { MailService } from '../mail/mail.service'
import { users, Prisma } from '@prisma/client'
import { JwtService } from '@nestjs/jwt'
import { randomBytes } from 'crypto'
import type { Response, Request } from 'express'
import * as bcrypt from 'bcrypt'

@Injectable()
export class AdminService {
    constructor( private prisma: PrismaService ) {}

    async get_users_service(request: Request, response: Response) {
        try {
            const users = await this.prisma.users.findMany({
                select: {
                    user_id: true,
                    first_name: true,
                    last_name: true,
                    email: true,
                    phone: true,
                    role: true
                },
                orderBy: {
                    created_at: 'desc'
                },
                take: 20
            })
        } catch(error) {
            console.log('[GET USERS ERROR]:', error)
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }
}
