import { BadRequestException, UnauthorizedException, InternalServerErrorException, Injectable, HttpException, ConflictException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { MailService } from '../mail/mail.service'
import { users, Prisma } from '@prisma/client'
import { JwtService } from '@nestjs/jwt'
import { randomBytes } from 'crypto'
import type { Response, Request } from 'express'
import * as bcrypt from 'bcrypt'
import { get_users_params_dto } from './admin.dto'
import { metadata } from 'reflect-metadata/no-conflict'

@Injectable()
export class AdminService {
    constructor( private prisma: PrismaService ) {}

    async get_users_service(dto: get_users_params_dto) {
        try {
            let current_page: number = Number(dto.page)
            let where_filters: any = {}
            const limit: number = 20
            if (dto.search) {
                const search_contains_numbers: boolean = /^[0-9]+$/.test(dto.search)
                if (search_contains_numbers) {
                    where_filters = {
                        role: dto.role,
                        phone: { contains: dto.search, mode: 'insensitive' }                            
                    }
                }
                else {
                    where_filters = {
                        role: dto.role,
                        OR: [
                            { first_name: { contains: dto.search, mode: 'insensitive' } },
                            { last_name: { contains: dto.search, mode: 'insensitive' } },
                            { email: { contains: dto.search, mode: 'insensitive' } }
                        ]
                    }
                }
            }
            const [total_users, users] = await this.prisma.$transaction([
                this.prisma.users.count({ where: where_filters }),
                this.prisma.users.findMany({
                    select: {
                        user_id: true,
                        first_name: true,
                        last_name: true,
                        email: true,
                        phone: true,
                        role: true
                    },
                    where: where_filters,
                    orderBy: { created_at: dto.orderby },
                    skip: (current_page - 1) * limit,
                    take: limit
                })
            ])
            const total_pages = Math.ceil(total_users / limit)
            //                       always round the number up if its not normal decimal
            return {
                users,
                metadata: {
                    current_page,
                    total_pages
                }
            }
        } catch(error) {
            console.log('[GET USERS ERROR]:', error)
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }
}

