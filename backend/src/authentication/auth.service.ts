import { BadRequestException, UnauthorizedException, InternalServerErrorException, Injectable, Res } from '@nestjs/common'
import { login_dto, register_dto, forgot_password_dto, reset_password_dto } from './auth.dto'
import { PrismaService } from '../prisma/prisma.service'
import { MailService } from '../mail/mail.service'
import { users } from '@prisma/client'
import { JwtService } from '@nestjs/jwt'
import { randomBytes, randomUUID } from 'crypto'
import type { Response } from 'express'
import * as bcrypt from 'bcrypt'

@Injectable()
export class AuthService {

    constructor ( private prisma:PrismaService, private jwt: JwtService, private mailer: MailService ) {}

    async register_users_service(dto: register_dto, response: Response) {
        console.log(dto)
        const email_exists: users | null = await this.prisma.users.findUnique({ where: {email: dto.email} })
        if (email_exists)
            throw new BadRequestException('email already in use') // needs to be asked about

        try {
            const encrypted_password: string = await bcrypt.hash(dto.password, 10)
            const new_user: users = await this.prisma.users.create({ data: {
                user_id: randomUUID(),
                first_name: dto.first_name,
                last_name: dto.last_name,
                email: dto.email,
                phone: dto.phone_number,
                role: dto.role,
                password: encrypted_password
            } })
            const user_check: users | null = await this.prisma.users.findUnique({ where: {user_id: new_user.user_id} })
            console.log(user_check)
        } catch(error) {
            console.log(error)
            throw new BadRequestException('Registration failed')
        }
        return response.status(201).json({ message: 'user created successfully' })
    }

    async login_users_service(dto: login_dto, response: Response) {
        console.log(dto)
        const user: users | null = await this.prisma.users.findUnique({ where: {email: dto.email} })
        if (!user)
            throw new UnauthorizedException('email or password incorrect')
        const password_check: boolean = await bcrypt.compare(dto.password, user.password)
        if (!password_check)
            throw new UnauthorizedException('email or password incorrect')
        const payload = {
            user_id : user.user_id,
            first_name: user.first_name,
            last_name: user.last_name,
            phone_number: user.phone,
            role: user.role
        }
        const token : string = await this.jwt.signAsync(payload)
        response.cookie('access_token', token, {
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000
        })
        return response.status(200).json({ message: 'user logged successfully' })
    }

    async forget_password_service(dto: forgot_password_dto, response: Response) {
        console.log(dto)
        const user: users | null = await this.prisma.users.findUnique({ where: {email: dto.email} })
        if (!user)
            return response.status(200).send()
        try {
            const token: string = randomBytes(32).toString('hex')
            const expire_time = new Date(Date.now() + 10 * 60 * 1000)
            // why new
            await this.prisma.users.update({
                where: { email: user.email },
                data: { reset_token: token, token_expire_time: expire_time }
            })
            this.mailer.send_reset_email(user.email, token)
            return response.status(200).send()
        } catch(error) {
            console.log(error)
            throw new InternalServerErrorException('something went wrong')
        }
    }

    async check_reset_password_token_service(token: string, response: Response) {
        const user: users | null = await this.prisma.users.findUnique({ where: {reset_token: token} })
        if (!user || !user.token_expire_time || user.token_expire_time < new Date())
            throw new BadRequestException('token is invalid or expired')
        return response.status(200).json({ message: 'token is valid' })
    }

    async reset_password_service(dto: reset_password_dto, response: Response) {
        const user: users | null = await this.prisma.users.findUnique({ where: {reset_token: dto.token} })
        if (!user || !user.token_expire_time || user.token_expire_time < new Date())
            throw new BadRequestException('token is invalid or expired')
        try {
            const encrypted_password: string = await bcrypt.hash(dto.password, 10)
            await this.prisma.users.update({
                where: {user_id: user.user_id},
                data: {
                    password: encrypted_password,
                    reset_token: null,
                    token_expire_time: null
                }
            })
        } catch(error) {
            console.log(error)
            throw new InternalServerErrorException('something went wrong')
        }
        return response.status(200).json({ message: 'token is valid' })
    }
}
