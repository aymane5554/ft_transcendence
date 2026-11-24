import { BadRequestException, UnauthorizedException, InternalServerErrorException, Injectable, HttpException, ConflictException, ForbiddenException, OnModuleInit } from '@nestjs/common'
import { loginDto, registerDto, forgotPasswordDto, resetPasswordDto, updateGoogleUserDto, code2faDto } from '../dto/auth.dto'
import { PrismaService } from '../prisma/prisma.service'
import { MailService } from '../mail/mail.service'
import { users, Prisma, temporary_users } from '@prisma/client'
import { JwtService } from '@nestjs/jwt'
import { randomBytes } from 'crypto'
import type { Response } from 'express'
import * as bcrypt from 'bcrypt'
import * as crypto from 'crypto'
import { RedisService } from '../redis/redis.service'
import { GooglePayloadInterface, OnboardingPayloadInterface, PayloadInterface, TwoFactorPayloadInterface } from '../interfaces/interfaces';
import { ConfigService } from '@nestjs/config';
import { moroccoRegions } from '../tools/regions'

@Injectable()
export class AuthService implements OnModuleInit {
    constructor ( private prisma:PrismaService, private jwt: JwtService, private mailer: MailService, private redis: RedisService , private config: ConfigService ) {}

    async onModuleInit() {
        try {
            const email = this.config.get<string>('SUPERADMIN_EMAIL')
            const first_name = this.config.get<string>('SUPERADMIN_FIRST_NAME')
            const last_name = this.config.get<string>('SUPERADMIN_LAST_NAME')
            const phone_number = this.config.get<string>('SUPERADMIN_PHONE_NUMBER')
            const region = this.config.get<string>('SUPERADMIN_REGION')
            const city = this.config.get<string>('SUPERADMIN_CITY')
            const password = this.config.get<string>('SUPERADMIN_PASSWORD')
            if (!email || !first_name || !last_name || !phone_number || !region || !city || !password) {
                console.log('[CREDENTIALS NOT FOUND]')
                return
            }
            const exists = await this.prisma.users.findUnique({ where: { email } })
            if (exists)
                return
            await this.prisma.users.create({
                data: {
                    email,
                    password: await bcrypt.hash(password, 10),
                    first_name,
                    last_name,
                    phone: phone_number,
                    region,
                    city,
                    role: 'superadmin',
                    enable_2fa: true
                },
            })
        } catch(error) {
            console.log("[CREATING SUPERADMIN ERROR]:", error)
        }
    }

    private async notifyAnalytics() {
        try {
            await fetch(`${process.env.ADMIN_CONTAINER_URL}/admin/analytics`, {
                method: 'POST',
                headers: { 'send-analytics-key': `${process.env.SEND_ANALYTICS_KEY}` }
            })
        } catch(error) {
            console.log('[NOTIFY ANALITYCS ERROR]', error)
        }
    }

    async registerUsersService(dto: registerDto) {
        try {
            dto.first_name = dto.first_name.trim()
            dto.last_name = dto.last_name.trim()
            dto.email = dto.email.trim()
            dto.phone_number = dto.phone_number.trim()
            const cities = moroccoRegions.get(dto.region)
            if (!cities)
                throw new BadRequestException('Invalid region')
            if (!cities.includes(dto.city))
                throw new BadRequestException('Invalid city')
            const hashed_password: string = await bcrypt.hash(dto.password, 10)
            const user: users = await this.prisma.users.create({ data: {
                first_name: dto.first_name,
                last_name: dto.last_name,
                email: dto.email,
                phone: dto.phone_number,
                region: dto.region,
                city: dto.city,
                role: dto.role,
                password: hashed_password
            } })
            await this.notifyAnalytics()
            return { user_id: user.user_id , message: 'User created successfully' }
        } catch(error) {
            console.log('[REGISTER USER ERROR]: ', error)
            if (error instanceof HttpException)
                throw error
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code == 'P2002')
                throw new ConflictException('Email already in use')
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async loginUsersService(dto: loginDto, response: Response) {
        try {
            dto.email = dto.email.trim()
            let user: users | null = await this.prisma.users.findUnique({ where: {email: dto.email} })
            if (!user || !user.password)
                throw new UnauthorizedException('Email or password incorrect')
            const password_check: boolean = await bcrypt.compare(dto.password, user.password)
            if (!password_check)
                throw new UnauthorizedException('Email or password incorrect')
            if (user.delete_at && user.deleted_by_admin)
                throw new UnauthorizedException('Email or password incorrect')
            else if (user.delete_at && !user.deleted_by_admin)
                await this.prisma.users.update({ where: { user_id: user.user_id }, data: { delete_at: null } })
            if (user.enable_2fa) {
                const code: number = crypto.randomInt(100000, 999999)
                const updated_user: users | null = await this.prisma.users.update({
                    where: { user_id: user.user_id },
                    data: { code_2fa: code.toString() }
                })
                if (!updated_user || !updated_user.code_2fa)
                    throw Error
                await this.mailer.send2faCodeEmail(updated_user.email, updated_user.code_2fa)
                const payload = {
                    user_id: user.user_id,
                    purpose: '2fa'
                }
                const token: string = await this.jwt.signAsync(payload, { expiresIn: '5m' })
                response.cookie('token_2fa', token, {
                    maxAge: 5 * 60 * 1000,
                    httpOnly: true,
                    secure: true
                })
                return response.status(200).json({ message: '2fa code sent successfully', enable_2fa: true })
            }
            const payload = {
                user_id : user.user_id,
                role: user.role,
                purpose: 'access',
            }
            const token : string = await this.jwt.signAsync(payload, { expiresIn: '1d' })
            response.cookie('access_token', token, {
                maxAge: 24 * 60 * 60 * 1000,
                httpOnly: true,
                secure: true
            })
            return response.status(200).json({ message: 'User logged in successfully', enable_2fa: false })
        } catch(error) {
            console.log('[LOGIN USER ERROR]: ', error)
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async loginAdminService(dto: loginDto, response: Response) {
        try {
            dto.email = dto.email.trim()
            const user: users | null = await this.prisma.users.findUnique({ where: { email: dto.email } })
            if (!user || !user.password)
                throw new UnauthorizedException('Email or password incorrect')
            const passwordCheck: boolean = await bcrypt.compare(dto.password, user.password)
            if (!passwordCheck)
                throw new UnauthorizedException('Email or password incorrect')
            if (user.delete_at && user.deleted_by_admin)
                throw new UnauthorizedException('Email or password incorrect')
            if (user.delete_at && !user.deleted_by_admin)
                await this.prisma.users.update({ where: { user_id: user.user_id }, data: { delete_at: null } })
            if (user.role !== 'admin' && user.role !== 'superadmin')
                throw new ForbiddenException('You don\'t have access to this page')
            const code: number = crypto.randomInt(100000, 999999)
            const updatedUser: users | null = await this.prisma.users.update({
                where: { user_id: user.user_id },
                data: { code_2fa: code.toString() }
            })
            if (!updatedUser || !updatedUser.code_2fa)
                throw Error
            await this.mailer.send2faCodeEmail(updatedUser.email, updatedUser.code_2fa)
            const payload = {
                user_id: user.user_id,
                purpose: '2fa'
            }
            const token = await this.jwt.signAsync(payload, { expiresIn: '5m' })
            response.cookie('token_2fa', token, {
                maxAge: 5 * 60 * 1000,
                httpOnly: true,
                secure: true
            })
            return response.status(200).json('Logged in successfully')
        } catch(error) {
            console.log('[LOGIN ADMIN ERROR]', error)
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async verify2faCodeService(dto: code2faDto, request_user: TwoFactorPayloadInterface, token_2fa: string, response: Response) {
        try {
            const user: users | null = await this.prisma.users.findUnique({ where: { user_id: request_user.user_id } })
            if (!user)
                throw new UnauthorizedException('Invalid or expired session, try to login again')
            if (user.code_2fa !== dto.code)
                throw new BadRequestException('Verification code invalid')
            await this.prisma.blacklisted_tokens.create({
                data: {
                    token: token_2fa,
                    expires_at: new Date(request_user.exp * 1000)
                }
            })
            await this.redis.blacklist(token_2fa, request_user.exp)
            response.clearCookie('token_2fa', { httpOnly: true, secure: true })
            await this.prisma.users.update({
                where: { user_id: request_user.user_id },
                data: {code_2fa: null}
            })
            const new_payload = {
                user_id : user.user_id,
                role: user.role,
                purpose: 'access'
            }
            const token : string = await this.jwt.signAsync(new_payload, { expiresIn: '1d' })
            response.cookie('access_token', token, {
                maxAge: 24 * 60 * 60 * 1000,
                httpOnly: true,
                secure: true
            })
            return response.status(200).json({ message: 'User logged successfully' })
        } catch (error) {
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async forgetPasswordService(dto: forgotPasswordDto) {
        try {
            dto.email = dto.email.trim()
            const user: users | null = await this.prisma.users.findUnique({ where: {email: dto.email} })
            if (!user)
                return { message: 'Verify link was sent to your email successfully' }
            const token: string = randomBytes(32).toString('hex')
            const expire_time = new Date(Date.now() + 10 * 60 * 1000)
            await this.prisma.users.update({
                where: { email: user.email },
                data: { reset_token: token, reset_token_expire_time: expire_time }
            })
            await this.mailer.send_reset_email(user.email, token)
            return { message: 'Verify link was sent to your email successfully' }
        } catch(error) {
            console.log('[FORGOT PASSWORD ERROR]: ', error)
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async resetPasswordTokenService(token: string) {
        if (!token)
            throw new UnauthorizedException('Invalid or expired session')
        const user: users | null = await this.prisma.users.findUnique({ where: {reset_token: token} })
        if (!user || !user.reset_token_expire_time || user.reset_token_expire_time < new Date())
            throw new UnauthorizedException('Invalid or expired session')
    }

    async resetPasswordService(dto: resetPasswordDto) {
        try {
            if (!dto.token)
                throw new UnauthorizedException('Invalid or expired session')
            const user: users | null = await this.prisma.users.findUnique({ where: {reset_token: dto.token} })
            if (!user || !user.reset_token_expire_time || user.reset_token_expire_time < new Date())
                throw new UnauthorizedException('Invalid or expired session')
            if (user.password) {
                const password_match = await bcrypt.compare(dto.password, user.password)
                if (password_match)
                    throw new BadRequestException('New password matches the old one')
            }
            const encrypted_password: string = await bcrypt.hash(dto.password, 10)
            await this.prisma.users.update({
                where: {user_id: user.user_id},
                data: {
                    password: encrypted_password,
                    reset_token: null,
                    reset_token_expire_time: null
                }
            })
            return { message: 'Password changed successfully' }
        } catch(error) {
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async googleAuthCallbackService(google_user: GooglePayloadInterface, response: Response) {
        try {
            if (!google_user || !google_user.email)
                throw new InternalServerErrorException('Something went wrong, try again later')
            const user: users | null = await this.prisma.users.findUnique({ where: { email: google_user.email } })
            if (!user) {
                try {
                    const temporary_user: temporary_users = await this.prisma.temporary_users.create({
                        data: {
                            email: google_user.email,
                            first_name: google_user.first_name,
                            last_name: google_user.last_name ? google_user.last_name : null
                        }
                    })
                    const onboarding_payload = {
                        temporary_user_id : temporary_user.user_id,
                        purpose: 'onboarding',
                        has_last_name: google_user.last_name ? true : false
                    }
                    const onboarding_token: string = await this.jwt.signAsync(onboarding_payload, { expiresIn: '10m' })
                    response.cookie('onboarding_token', onboarding_token, {
                        maxAge: 10 * 60 * 1000,
                        httpOnly: true,
                        secure: true
                    })
                    return response.redirect(`${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}/onboarding`)
                } catch (error) {
                    console.log('[TEMPORARY USERS ERROR]: ', error)
                    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code == 'P2002') {
                        const temporary_user: temporary_users | null = await this.prisma.temporary_users.findUnique({ where: { email: google_user.email } })
                        if (!temporary_user)
                            throw new InternalServerErrorException('Something went wrong, try again later')
                        const onboarding_payload = {
                            temporary_user_id : temporary_user.user_id,
                            purpose: 'onboarding',
                            has_last_name: google_user.last_name ? true : false
                        }
                        const onboarding_token: string = await this.jwt.signAsync(onboarding_payload, { expiresIn: '10m' })
                        response.cookie('onboarding_token', onboarding_token, {
                            maxAge: 10 * 60 * 1000,
                            httpOnly: true,
                            secure: true
                        })
                        return response.redirect(`${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}/onboarding`)
                    }
                    throw new InternalServerErrorException('Something went wrong, try again later')
                }
            }
            if (user.delete_at && user.deleted_by_admin)
                return response.redirect(`${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}?error=You%20can't%20login`)
            else if (user.delete_at && !user.deleted_by_admin)
                await this.prisma.users.update({ where: { user_id: user.user_id }, data: { delete_at: null } })
            if (user.enable_2fa) {
                const code: number = crypto.randomInt(100000, 999999)
                const updated_user: users | null = await this.prisma.users.update({
                    where: { user_id: user.user_id },
                    data: { code_2fa: code.toString() }
                })
                if (!updated_user || !updated_user.code_2fa)
                    throw Error
                await this.mailer.send2faCodeEmail(updated_user.email, updated_user.code_2fa)
                const payload = {
                    user_id: user.user_id,
                    purpose: '2fa'
                }
                const token: string = await this.jwt.signAsync(payload, { expiresIn: '5m' })
                response.cookie('token_2fa', token, {
                    maxAge: 5 * 60 * 1000,
                    httpOnly: true,
                    secure: true
                })
                return response.redirect(`${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}/login/2fa`)
            }
            const payload = {
                user_id : user.user_id,
                purpose: 'access',
                role: user.role
            }
            const access_token: string = await this.jwt.signAsync(payload, { expiresIn: '1d' })
            response.cookie('access_token', access_token, {
                maxAge: 24 * 60 * 60 * 1000,
                httpOnly: true,
                secure: true
            })
            return response.redirect(`${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}`)
        } catch(error) {
            console.log('[REGISTER GOOGLE USER ERROR]: ', error)
            return response.redirect(`${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}?error=Something%20went%20wrong,%20try%20again%20later`)
        }
    }

    async updateGoogleUserService(dto: updateGoogleUserDto, request_user: OnboardingPayloadInterface, onboarding_token: string, response: Response) {
        try {
            dto.phone_number = dto.phone_number.trim()
            const temporary_user: temporary_users | null = await this.prisma.temporary_users.findUnique({ where: { user_id: request_user.temporary_user_id } })
            if (!temporary_user)
                throw new InternalServerErrorException('Something went wrong, try again later')
            if (!temporary_user.last_name && !dto.last_name)
                throw new BadRequestException("Last name required")
            if (!temporary_user.last_name)
                dto.last_name = dto.last_name!.trim()
            dto.phone_number = dto.phone_number.trim()
            const cities = moroccoRegions.get(dto.region)
            if (!cities)
                throw new BadRequestException('Invalid region')
            if (!cities.includes(dto.city))
                throw new BadRequestException('Invalid city')
            const user = await this.prisma.users.create({
                data: {
                    first_name: temporary_user.first_name,
                    last_name: temporary_user.last_name ? temporary_user.last_name : dto.last_name!,
                    email: temporary_user.email,
                    region: dto.region,
                    city: dto.city,
                    phone: dto.phone_number,
                    role: dto.role
                }
            })
            await this.notifyAnalytics()
            await this.prisma.temporary_users.delete({ where: { user_id: temporary_user.user_id } })
            await this.prisma.blacklisted_tokens.create({
                data: {
                    token: onboarding_token,
                    expires_at: new Date(request_user.exp * 1000)
                }
            })
            await this.redis.blacklist(onboarding_token, request_user.exp)
            response.clearCookie('onboarding_token', { httpOnly: true, secure: true })
            const new_payload = {
                user_id : user.user_id,
                purpose: 'access',
                role: user.role
            }
            const access_token: string = await this.jwt.signAsync(new_payload, { expiresIn: '1d' })
            response.cookie('access_token', access_token, {
                maxAge: 24 * 60 * 60 * 1000,
                httpOnly: true,
                secure: true
            })
            return response.status(200).json({ message: 'Data updated successfully' })
        } catch(error) {
            console.log('[UPDATE GOOGLE USER ERROR]: ', error)
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }

    async logoutUserService(access_token: string, response: Response) {
        try {
            response.clearCookie('access_token', { httpOnly: true, secure: true })
            if (access_token) {
                let payload: PayloadInterface | null = null
                try {
                    payload = await this.jwt.verifyAsync<PayloadInterface>(access_token)
                } catch {}
                if (payload?.exp) {
                    const nowInSeconds = Math.floor(Date.now() / 1000)
                    if (payload.exp > nowInSeconds) {
                        await this.prisma.blacklisted_tokens.create({
                            data: {
                                token: access_token,
                                expires_at: new Date(payload.exp * 1000)
                            }
                        })
                        await this.redis.blacklist(access_token, payload.exp)
                    }
                }
            }
            return response.status(200).json({ message: 'Logged out successfully' })
        } catch(error) {
            console.log('[LOGOUT USER ERROR]: ', error)
            if (error instanceof HttpException)
                throw error
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code == 'P2002')
                return response.status(200).json({ message: 'Logged out successfully' })
            throw new InternalServerErrorException('Something went wrong, try again later')
        }
    }
}
