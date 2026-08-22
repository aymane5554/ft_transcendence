import { BadRequestException, UnauthorizedException, InternalServerErrorException, Injectable, HttpException, ConflictException } from '@nestjs/common'
import { login_dto, register_dto, forgot_password_dto, reset_password_dto, update_google_user_dto } from './auth.dto'
import { PrismaService } from '../prisma/prisma.service'
import { MailService } from '../mail/mail.service'
import { users, Prisma } from '@prisma/client'
import { JwtService } from '@nestjs/jwt'
import { randomBytes, randomUUID } from 'crypto'
import type { Response, Request } from 'express'
import * as bcrypt from 'bcrypt'

@Injectable()
export class AuthService {

    constructor ( private prisma:PrismaService, private jwt: JwtService, private mailer: MailService ) {}

    async register_users_service(dto: register_dto, response: Response) {
        try {
            const encrypted_password: string = await bcrypt.hash(dto.password, 10)
            await this.prisma.users.create({ data: {
                user_id: randomUUID(),
                first_name: dto.first_name,
                last_name: dto.last_name,
                email: dto.email,
                phone: dto.phone_number,
                role: dto.role,
                password: encrypted_password
            } })
        } catch(error) {
            console.log('[REGISTER USER ERROR]: ', error)
            if (error instanceof Prisma.PrismaClientKnownRequestError) {
                //data already in use
                if (error.code == '2002')
                    throw new ConflictException('email already in use')
            }
            throw new InternalServerErrorException('something went wrong, try again later')
        }
        return response.status(201).json({ message: 'user created successfully' })
    }

    async login_users_service(dto: login_dto, response: Response) {
        try {
            const user: users | null = await this.prisma.users.findUnique({ where: {email: dto.email} })
            if (!user)
                throw new UnauthorizedException('email or password incorrect')
            if (!user.password)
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
        } catch(error) {
            console.log('[LOGIN USER ERROR]: ', error)
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }

    async forget_password_service(dto: forgot_password_dto, response: Response) {
        const user: users | null = await this.prisma.users.findUnique({ where: {email: dto.email} })
        if (!user)
            return response.status(200).json({ message: 'verify link was sent to your email successfully' })
        try {
            const token: string = randomBytes(32).toString('hex')
            const expire_time = new Date(Date.now() + 10 * 60 * 1000)
            // why new
            await this.prisma.users.update({
                where: { email: user.email },
                data: { reset_token: token, token_expire_time: expire_time }
            })
            await this.mailer.send_reset_email(user.email, token)
            return response.status(200).json({ message: 'verify link was sent to your email successfully' })
        } catch(error) {
            console.log('[FORGOT PASSWORD ERROR]: ', error)
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }

    async reset_password_token_service(token: string, response: Response) {
        const user: users | null = await this.prisma.users.findUnique({ where: {reset_token: token} })
        if (!user || !user.token_expire_time || user.token_expire_time < new Date())
            throw new BadRequestException('invalid or expired session')
        return response.status(200).send()
    }

    async reset_password_service(dto: reset_password_dto, response: Response) {
        const user: users | null = await this.prisma.users.findUnique({ where: {reset_token: dto.token} })
        if (!user || !user.token_expire_time || user.token_expire_time < new Date())
            throw new BadRequestException('invalid or expired session')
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
            return response.status(200).json({ message: 'password changed successfully' })
        } catch(error) {
            console.log('[RESET PASSWORD ERROR]: ', error)
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }

    async google_auth_redirect_service(request: any, response: Response) {
        try {

            const google_user: any = request.user
            let user: users | null = await this.prisma.users.findUnique({ where: { email: google_user.email } })
            if (!user) {
                user = await this.prisma.users.create({
                    data: {
                        user_id: randomUUID(),
                        email: google_user.email,
                        first_name: google_user.first_name,
                        last_name: google_user.last_name,
                        phone: null,
                        password: null,
                        role:null
                    }
                })
            }
            if (!user.role || !user.phone) {
                const onbroading_payload = {
                    user_id : user.user_id,
                    first_name: user.first_name,
                    last_name: user.last_name
                }
                const onbroading_token: string = await this.jwt.signAsync(onbroading_payload)
                response.cookie('onbroading_token', onbroading_token, {
                    httpOnly: true,
                    sameSite: 'lax',
                    maxAge: 10 * 60 * 1000
                })
                return response.redirect('http://localhost:3000/onbroading')
            }
            const payload = {
                user_id : user.user_id,
                first_name: user.first_name,
                last_name: user.last_name,
                phone_number: user.phone,
                role: user.role
            }
            const access_token: string = await this.jwt.signAsync(payload)
            response.cookie('access_token', access_token, {
                httpOnly: true,
                sameSite: 'lax',
                maxAge: 24 * 60 * 60 * 1000
            })
            return response.redirect('http://localhost:3000/home')
        } catch(error) {
            console.log('[REGISTER GOOGLE USER ERROR]: ', error)
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }

    async update_google_user_service(dto: update_google_user_dto, request: any, response: Response) {
        const onbroading_token: string | null = request.cookies['onbroading_token']
        if (!onbroading_token)
            throw new UnauthorizedException('Onboarding session expired. Please sign in with Google again.')
        let payload: any
        let updated_user: users | null
        try {
            payload = await this.jwt.verifyAsync(onbroading_token)
        } catch(error) {
            console.log('[UPDATE GOOGLE USER JWT ERROR]: ', error)
            throw new UnauthorizedException('invalid or expired session')
        }
        try {
            updated_user = await this.prisma.users.update({ 
                where: { user_id: payload.user_id },
                data: {
                    role: dto.role,
                    phone: dto.phone_number
                }
            })
            await this.prisma.blacklisted_tokens.create({
                data: {
                    token_id: randomUUID(),
                    token: onbroading_token,
                    expires_at: new Date(payload.exp * 1000)
                }
            })
            response.clearCookie('onbroading_token')
            const new_payload = {
                user_id : updated_user.user_id,
                first_name: updated_user.first_name,
                last_name: updated_user.last_name,
                phone_number: updated_user.phone,
                role: updated_user.role
            }
            const access_token: string = await this.jwt.signAsync(new_payload)
            response.cookie('access_token', access_token, {
                httpOnly: true,
                sameSite: 'lax', // needs to be asked about
                maxAge: 24 * 60 * 60 * 1000
            })
            return response.status(200).json({ message: 'infos updated successfully' })
        } catch(error) {
            console.log('[UPDATE GOOGLE USER ERROR]: ', error)
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }

    async logout_user_service(request: Request, response: Response) {
        const access_token: string | null = request.cookies.access_token
        if (access_token) {
            const decoded_payload = this.jwt.decode(access_token)
            if (decoded_payload && decoded_payload.exp) {
                try {
                    await this.prisma.blacklisted_tokens.create({
                        data: {
                            token_id: randomUUID(),
                            token: access_token,
                            expires_at: new Date(decoded_payload.exp * 1000)
                        }
                    })
                } catch(error) {
                    console.log('[LOGOUT USER ERROR]: ', error)
                    throw new InternalServerErrorException('something went wrong, try again later')
                }
            }
            response.clearCookie('acces_token')
        }
        response.status(200).json({ message: 'logged out successfully' })
    }

}
