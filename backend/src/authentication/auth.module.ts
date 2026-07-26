import { Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { readFileSync } from 'fs'
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';

@Module({
	imports: [
		JwtModule.register({
			privateKey: readFileSync(__dirname + '/../../keys/private.key', 'utf-8'),
			publicKey: readFileSync(__dirname + '/../../keys/public.key', 'utf-8'),
			signOptions: {algorithm: 'RS256', expiresIn: '1d'}
		})
	],
	controllers: [AuthController],
	providers: [AuthService, PrismaService, MailService]
})
export class AuthModule {}
