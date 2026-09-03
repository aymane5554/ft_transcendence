import { BadRequestException, UnauthorizedException, InternalServerErrorException, Injectable, HttpException, ConflictException } from '@nestjs/common'
import { login_dto, register_dto, forgot_password_dto, reset_password_dto, update_google_user_dto, code_2fa_dto } from './auth.dto'
import { PrismaService } from '../prisma/prisma.service'
import { MailService } from '../mail/mail.service'
import { users, Prisma, temporary_users } from '@prisma/client'
import { JwtService } from '@nestjs/jwt'
import { randomBytes } from 'crypto'
import { readFileSync } from 'fs'
import type { Response, Request } from 'express'
import * as bcrypt from 'bcrypt'
import * as crypto from 'crypto';
import * as path from 'path';

@Injectable()
export class AuthService {
    constructor ( private prisma:PrismaService, private jwt: JwtService, private mailer: MailService ) {}

    async register_users_service(dto: register_dto) {
        try {
            const encrypted_password: string = await bcrypt.hash(dto.password, 10)
            await this.prisma.users.create({ data: {
                first_name: dto.first_name,
                last_name: dto.last_name,
                email: dto.email,
                phone: dto.phone_number,
                role: dto.role,
                password: encrypted_password,
                access_token_version: 1
            } })
        } catch(error) {
            console.log('[REGISTER USER ERROR]: ', error)
            if (error instanceof Prisma.PrismaClientKnownRequestError) {
                if (error.code == 'P2002')
                    throw new ConflictException('email already in use')
            }
            throw new InternalServerErrorException('something went wrong, try again later')
        }
        return { message: 'user created successfully' }
    }

    async login_users_service(dto: login_dto, response: Response) {
        try {
            const user: users | null = await this.prisma.users.findUnique({ where: {email: dto.email} })
            if (!user || !user.password)
                throw new UnauthorizedException('email or password incorrect')
            const password_check: boolean = await bcrypt.compare(dto.password, user.password)
            if (!password_check)
                throw new UnauthorizedException('email or password incorrect')
            // 2fa condition
            if (user.enable_2fa) {
                const payload = {
                    user_id: user.user_id,
                    access_token_version: user.access_token_version
                }
                const token: string = await this.jwt.signAsync(payload)
                response.cookie('token_2fa', token, {
                    httpOnly: true,
                    maxAge: 5 * 60 * 1000
                })
                return response.status(200).json({ enable_2fa: true })
            }
            const payload = {
                user_id : user.user_id,
                role: user.role,
                access_token_version: user.access_token_version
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

    async forget_password_service(dto: forgot_password_dto) {
        try {
            const user: users | null = await this.prisma.users.findUnique({ where: {email: dto.email} })
            if (!user)
                return { message: 'verify link was sent to your email successfully' }
            const token: string = randomBytes(32).toString('hex')
            const expire_time = new Date(Date.now() + 10 * 60 * 1000)
            await this.prisma.users.update({
                where: { email: user.email },
                data: { reset_token: token, reset_token_expire_time: expire_time }
            })
            await this.mailer.send_reset_email(user.email, token)
            return { message: 'verify link was sent to your email successfully' }
        } catch(error) {
            console.log('[FORGOT PASSWORD ERROR]: ', error)
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }

    async reset_password_token_service(token: string) {
        if (!token)
            throw new UnauthorizedException('invalid or expired session')
        const user: users | null = await this.prisma.users.findUnique({ where: {reset_token: token} })
        if (!user || !user.reset_token_expire_time || user.reset_token_expire_time < new Date())
            throw new UnauthorizedException('invalid or expired session')
    }

    async reset_password_service(dto: reset_password_dto) {
        try {
            const user: users | null = await this.prisma.users.findUnique({ where: {reset_token: dto.token} })
            if (!user || !user.reset_token_expire_time || user.reset_token_expire_time < new Date())
                throw new UnauthorizedException('invalid or expired session')
            const encrypted_password: string = await bcrypt.hash(dto.password, 10)
            await this.prisma.users.update({
                where: {user_id: user.user_id},
                data: {
                    password: encrypted_password,
                    reset_token: null,
                    reset_token_expire_time: null,
                    access_token_version: { increment: 1 }
                }
            })
            return { message: 'password changed successfully' }
        } catch(error) {
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }

    async google_auth_redirect_service(request: any, response: Response) {
        try {
            const google_user: any = request.user
            const user: users | null = await this.prisma.users.findUnique({ where: { email: google_user.email } })
            // google user doesnt exist
            if (!user) {
                try {
                    const temporary_user: temporary_users = await this.prisma.temporary_users.create({
                        data: {
                            email: google_user.email,
                            first_name: google_user.first_name,
                            last_name: google_user.last_name
                        }
                    })
                    const onbroading_payload = { temporary_user_id : temporary_user.user_id }
                    const onbroading_token: string = await this.jwt.signAsync(onbroading_payload)
                    response.cookie('onbroading_token', onbroading_token, {
                        httpOnly: true,
                        sameSite: 'lax',
                        maxAge: 10 * 60 * 1000
                    })
                    return response.redirect('http://localhost:3000/onbroading')
                } catch (error) {
                    console.log('[TEMPORARY USERS ERROR]: ', error)
                    if (error instanceof Prisma.PrismaClientKnownRequestError) {
                        if (error.code == 'P2002') {
                            const temporary_user: temporary_users | null = await this.prisma.temporary_users.findUnique({ where: { email: google_user.email } })
                            if (!temporary_user)
                                throw new InternalServerErrorException('something went wrong, try again later')
                            const onbroading_payload = { temporary_user_id : temporary_user.user_id }
                            const onbroading_token: string = await this.jwt.signAsync(onbroading_payload)
                            response.cookie('onbroading_token', onbroading_token, {
                                httpOnly: true,
                                sameSite: 'lax',
                                maxAge: 10 * 60 * 1000
                            })
                            return response.redirect('http://localhost:3000/onbroading')
                        }
                    }
                    throw new InternalServerErrorException('something went wrong, try again later')
                }
            }
            const payload = {
                user_id : user.user_id,
                role: user.role,
                access_token_version: user.access_token_version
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
        const onbroading_token: string | null = request.cookies.onbroading_token
        if (!onbroading_token)
            throw new UnauthorizedException('Onboarding session expired. Please sign up with Google again.')
        let payload: any
        try {
            payload = await this.jwt.verifyAsync(onbroading_token)
        } catch(error) {
            console.log('[UPDATE GOOGLE USER JWT ERROR]: ', error)
            throw new UnauthorizedException('Onboarding session expired. Please sign up with Google again.')
        }
        try {
            const temporary_user: temporary_users | null = await this.prisma.temporary_users.findUnique({ where: { user_id: payload.temporary_user_id } })
            if (!temporary_user)
                throw new InternalServerErrorException('something went wrong, try again later')
            const user = await this.prisma.users.create({
                data: {
                    first_name: temporary_user.first_name,
                    last_name: temporary_user.last_name,
                    email: temporary_user.email,
                    phone: dto.phone_number,
                    role: dto.role,
                    access_token_version: 1
                }
            })
            await this.prisma.temporary_users.delete({ where: { user_id: temporary_user.user_id } })
            await this.prisma.blacklisted_tokens.create({     
                data: {
                    token: onbroading_token,
                    expires_at: new Date(payload.exp * 1000)
                }
            })
            response.clearCookie('onbroading_token')
            const new_payload = {
                user_id : user.user_id,
                role: user.role,
                access_token_version: user.access_token_version
            }
            const access_token: string = await this.jwt.signAsync(new_payload)
            response.cookie('access_token', access_token, {
                httpOnly: true,
                sameSite: 'lax',
                maxAge: 24 * 60 * 60 * 1000
            })
            return response.status(200).json({ message: 'infos updated successfully' })
        } catch(error) {
            console.log('[UPDATE GOOGLE USER ERROR]: ', error)
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }

    async logout_user_service(request: Request, response: Response) {
        try {
            const access_token: string | null = request.cookies.access_token
            if (access_token) {
                response.clearCookie('access_token')
                const decoded_payload = this.jwt.decode(access_token)
                if (decoded_payload && decoded_payload.exp) {
                    await this.prisma.blacklisted_tokens.create({     
                        data: {
                            token: access_token,
                            expires_at: new Date(decoded_payload.exp * 1000) 
                        }
                    })
                }
            }
            return response.status(200).json({ message: 'logged out successfully' })
        } catch(error) {
            console.log('[LOGOUT USER ERROR]: ', error)
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }

    async send_2fa_code_service(request: Request) {
        try {
            const request_user: any = request.user
            const user: users | null = await this.prisma.users.findUnique({ where: { user_id: request_user.user_id } })
            if (!user)
                throw new UnauthorizedException('unauthorized for this page')
            const code: number = crypto.randomInt(100000, 999999)
            console.log(code)
            const updated_user: users | null = await this.prisma.users.update({
                where: { user_id: user.user_id },
                data: { code_2fa: code.toString() }
            })
            if (!updated_user || !updated_user.code_2fa)
                throw 'error'
            await this.mailer.send2faCodeEmail(user.email, updated_user.code_2fa)
            return { message: 'verification code was sent successfully' }
        } catch (error) {
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }

    async verify_2fa_code_service(dto: code_2fa_dto, request: Request, response: Response) {
        try {
            const token_2fa = request.cookies.token_2fa
            if (!token_2fa)
                throw new UnauthorizedException('invalid or expired session, try to login again')
            const public_key: string = readFileSync(path.join(process.cwd(), '../keys/public-key.pem'), 'utf-8')
            const payload = await this.jwt.verifyAsync(token_2fa, { publicKey: public_key, algorithms: ['RS256'] })
            const user: users | null = await this.prisma.users.findUnique({ where: { user_id: payload.user_id } })
            if (!user)
                throw new UnauthorizedException('invalid or expired session, try to login again')
            if (user.code_2fa !== dto.code)
                throw new BadRequestException('verification code invalid')
            await this.prisma.blacklisted_tokens.create({
                data: {
                    token: token_2fa,
                    expires_at: new Date(payload.exp * 1000)
                }
            })
            const new_payload = {
                user_id : user.user_id,
                role: user.role,
                access_token_version: user.access_token_version
            }
            const token : string = await this.jwt.signAsync(new_payload)
            response.cookie('access_token', token, {
                httpOnly: true,
                maxAge: 24 * 60 * 60 * 1000
            })
            return response.status(200).json({ message: 'user logged successfully' })
        } catch (error) {
            if (error instanceof HttpException)
                throw error
            if (error instanceof Error) {
				if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError')
					throw new UnauthorizedException('invalid or expired session, try to login again')
			}
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }
}
