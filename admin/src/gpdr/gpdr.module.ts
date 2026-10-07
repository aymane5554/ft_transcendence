import { Module } from '@nestjs/common';
import { GpdrController } from './gpdr.controller';
import { GpdrService } from './gpdr.service';
import { pdfgeneration } from './gdpr_info_gen';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { JwtService } from '@nestjs/jwt';
import { RedisService } from '../redis/redis.service';

@Module({
  controllers: [GpdrController],
  providers: [GpdrService, pdfgeneration, PrismaService, MailService, JwtService, RedisService]
})
export class GpdrModule {}
