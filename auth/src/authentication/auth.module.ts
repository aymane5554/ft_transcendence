import { Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { readFileSync } from 'fs'
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { ThrottlerModule } from '@nestjs/throttler';
import { GoogleStrategy } from './google.strategy';
import * as path from 'path';

@Module({
	imports: [
		JwtModule.register({
			privateKey: readFileSync(path.join(process.cwd(), '../keys/private.key'), 'utf-8'),
			publicKey: readFileSync(path.join(process.cwd(), '../keys/private.key'), 'utf-8'),
			signOptions: {algorithm: 'RS256', expiresIn: '1d'}
		}),
		ThrottlerModule.forRoot([{
			ttl: 600000,
			limit: 10
		}])
	],
	controllers: [AuthController],
	providers: [AuthService, PrismaService, MailService, GoogleStrategy]
})
export class AuthModule {}
