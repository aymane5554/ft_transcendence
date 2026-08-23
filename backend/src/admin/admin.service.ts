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

    async get_users(request: Request, response: Response) {
        
    }

}
