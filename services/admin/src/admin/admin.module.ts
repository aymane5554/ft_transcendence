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

@Module({
	imports: [
		JwtModule.register({ publicKey: readFileSync('/usr/keys/public-key.pem', 'utf-8') }),
		ScheduleModule.forRoot()
	],
  providers: [AdminService, PrismaService, MailService, UserCleanService, TokenCleanService, RedisService, AdminGateway, pdfgeneration, WebsocketGuard],
  controllers: [AdminController]
})
export class AdminModule {}
