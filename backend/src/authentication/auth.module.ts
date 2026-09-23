import { Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { readFileSync } from 'fs'
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { GoogleStrategy } from '../strategy/google.strategy'
import { TokenCleanService } from '../cron/token.clean.service';
import { UserCleanService } from '../cron/user.clean.service';
import * as path from 'path';

@Module({
	imports: [
		JwtModule.register({
			privateKey: readFileSync(path.join(process.cwd(), '../keys/private-key.pem'), 'utf-8'),
			publicKey: readFileSync(path.join(process.cwd(), '../keys/public-key.pem'), 'utf-8'),
			signOptions: {algorithm: 'RS256', expiresIn: '1d'}
		})
	],
	controllers: [AuthController],
	providers: [AuthService, PrismaService, MailService, GoogleStrategy, TokenCleanService, UserCleanService]
})
export class AuthModule {}
