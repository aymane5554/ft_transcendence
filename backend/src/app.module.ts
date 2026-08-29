import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MailService } from './mail/mail.service';
import { ScheduleModule } from '@nestjs/schedule'
import { ConfigModule } from '@nestjs/config';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [AdminModule, ScheduleModule.forRoot(), ConfigModule.forRoot({
    envFilePath: '../.env',
    isGlobal: true
  })],
  controllers: [AppController],
  providers: [AppService, MailService],
})

export class AppModule {}
