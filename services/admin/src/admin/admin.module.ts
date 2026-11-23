import { Module } from '@nestjs/common';
import { AdminAdminsService } from './admin.admins.service';
import { AdminPharmaciesService } from './admin.pharmacies.service';
import { AdminProductsService } from './admin.products.service';
import { AdminUsersService } from './admin.users.service';
import { AnalyticsNotifierService } from './analytics.notifier.service';
import { PharmacyAvatarService } from './pharmacy.avatar.service';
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
import { AdminAnalyticsService } from '../gateway/admin.analytics.service';
import { ProductsSeedService } from '../prisma/products.seed.service';

@Module({
	imports: [
		JwtModule.register({ publicKey: readFileSync('/usr/keys/public-key.pem', 'utf-8') }),
		ScheduleModule.forRoot()
	],
  providers: [
	AdminAdminsService,
	AdminPharmaciesService,
	AdminProductsService,
	AdminUsersService,
	AnalyticsNotifierService,
	PharmacyAvatarService,
	AdminAnalyticsService,
	PrismaService,
	ProductsSeedService,
	MailService,
	UserCleanService,
	TokenCleanService,
	RedisService,
	AdminGateway,
	pdfgeneration,
	WebsocketGuard
  ],
  controllers: [AdminController]
})
export class AdminModule {}
