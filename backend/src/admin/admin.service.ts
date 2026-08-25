import { BadRequestException, UnauthorizedException, InternalServerErrorException, Injectable, HttpException, ConflictException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { MailService } from '../mail/mail.service'
import { users, Prisma } from '@prisma/client'
import { JwtService } from '@nestjs/jwt'
import { randomBytes } from 'crypto'
import type { Response, Request } from 'express'
import * as bcrypt from 'bcrypt'
import { get_users_params_dto } from './admin.dto'

@Injectable()
export class AdminService {
    constructor( private prisma: PrismaService ) {}

    async get_users_service(dto: get_users_params_dto, response: Response) {
        try {
            let page: number = Number(dto.page)
            const limit: number = 20
            const users = await this.prisma.users.findMany({
                select: {
                    user_id: true,
                    first_name: true,
                    last_name: true,
                    email: true,
                    phone: true,
                    role: true
                },
                where: {
                    role: dto.role
                    
                },
                orderBy: {
                    created_at: 'desc'
                },
                take: 20,
                skip: (page - 1) * limit
            })
            return response.status(200).json({ users })
        } catch(error) {
            console.log('[GET USERS ERROR]:', error)
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }
}
