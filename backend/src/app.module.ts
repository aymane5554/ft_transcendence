import { Module } from '@nestjs/common';
import { AuthModule } from './authentication/auth.module';
import { MailService } from './mail/mail.service';
import { ScheduleModule } from '@nestjs/schedule'
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [AuthModule, ScheduleModule.forRoot()],
  controllers: [],
  providers: [MailService],
})

export class AppModule {}
