import { Injectable, BadRequestException, UnauthorizedException, Req } from '@nestjs/common'
import { login_dto, register_dto } from './auth.dto'
import { PrismaService } from '../prisma/prisma.service'
import { users } from '../../generated/prisma/client'
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt'


@Injectable()
export class AuthService {

    constructor ( private readonly prisma:PrismaService, private readonly jwt:JwtService ) {}

    async register_users(dto: register_dto) : Promise<void> {
        console.log(dto)
        const email_exists: users | null = await this.prisma.users.findUnique({ where: {email: dto.email} })
        if (email_exists)
            throw new BadRequestException('email already in use') // needs to be asked about

        try {
            const encrypted_password:string = await bcrypt.hash(dto.password, 10)
            await this.prisma.users.create({ data: {
                first_name: dto.first_name,
                last_name: dto.last_name,
                email: dto.email,
                phone: dto.phone_number,
                role: dto.role,
                password: encrypted_password
            } })
        } catch(error) {
            console.log(error)
            throw new BadRequestException('Registration failed')
        }
    }

    async login_users(dto: login_dto) : Promise<string> {
        console.log(dto)
        const user: users | null = await this.prisma.users.findUnique({ where: {email: dto.email} })
        if (!user)
            throw new UnauthorizedException('email or password incorrect')
        const password_check: boolean = await bcrypt.compare(dto.password, user.password)
        if (!password_check)
            throw new UnauthorizedException('email or password incorrect')
        const token: string = await this.jwt.signAsync({
            user_id : user.user_id,
            email: user.email,
            role: user.role
        })
        return token
    }

    async token_verifier(@Req() request: Request) : Promise<boolean> {
        
        
        return true
    }

}
