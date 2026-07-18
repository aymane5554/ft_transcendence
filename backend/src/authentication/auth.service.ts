import { BadRequestException, UnauthorizedException, Injectable } from '@nestjs/common'
import { login_dto, register_dto } from './auth.dto'
import { PrismaService } from '../prisma/prisma.service'
import { users } from '@prisma/client'
import { JwtService } from '@nestjs/jwt'
import { randomUUID } from 'crypto'
import * as bcrypt from 'bcrypt'


@Injectable()
export class AuthService {

    constructor ( private prisma:PrismaService, private jwt: JwtService ) {}

    async register_users_service(dto: register_dto) {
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
    }

    async login_users_service(dto: login_dto) {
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
        return token
    }

}
