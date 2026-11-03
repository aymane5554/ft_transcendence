import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { PrismaService } from '../prisma/prisma.service';
import { JwtModule } from '@nestjs/jwt';
import { MailService } from '../mail/mail.service';
import { readFileSync } from 'fs'
import { UserCleanService } from '../cron/user.clean.service';
import { RedisService } from '../redis/redis.service'
import { AdminGateway } from '../gateway/admin.gateway';
import { pdfgeneration } from './gdpr_info_gen';
import { WebsocketGuard } from '../guards/websocket.guard';
import { TokenCleanService } from '../cron/token.clean.service';
import { ScheduleModule } from '@nestjs/schedule'
import { ThrottlerModule } from '@nestjs/throttler';


@Module({
	imports: [
		ThrottlerModule.forRoot({
			throttlers: [{ ttl: 60000, limit: 10 }],
			errorMessage: 'too many attempts, try again in 1 minute'
		}),
		JwtModule.register({
			privateKey: readFileSync('../keys/private-key.pem', 'utf-8'),
			publicKey: readFileSync('../keys/public-key.pem', 'utf-8'),
			signOptions: {algorithm: 'RS256', expiresIn: '1d'}
		}),
		ScheduleModule.forRoot()
	],
  providers: [AdminService, PrismaService, MailService, UserCleanService, TokenCleanService, RedisService, AdminGateway, pdfgeneration, WebsocketGuard],
  controllers: [AdminController]
})
export class AdminModule {}
