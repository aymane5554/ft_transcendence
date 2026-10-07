import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { PrismaService } from '../prisma/prisma.service';
import { JwtModule } from '@nestjs/jwt';
import { MailService } from '../mail/mail.service';
import { readFileSync } from 'fs'
import { UserCleanService } from '../cron/user.clean.service';
import { RedisService } from '../redis/redis.service'
import { AdminGateway } from './admin.gateway';

@Module({
	imports: [
		JwtModule.register({
			privateKey: readFileSync('/usr/keys/private-key.pem', 'utf-8'),
			publicKey: readFileSync('/usr/keys/private-key.pem', 'utf-8'),
			signOptions: {algorithm: 'RS256', expiresIn: '1d'}
		})
	],
  providers: [AdminService, PrismaService, MailService, UserCleanService, RedisService, AdminGateway],
  controllers: [AdminController]
})
export class AdminModule {}
