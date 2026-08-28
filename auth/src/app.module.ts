import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './authentication/auth.module';
import { MailService } from './mail/mail.service';
import { ScheduleModule } from '@nestjs/schedule'
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [AuthModule, ScheduleModule.forRoot(), ConfigModule.forRoot({
    //                  needs to know about more
    envFilePath: '../../.env',
    isGlobal: true
  })],
  controllers: [AppController],
  providers: [AppService, MailService],
})

export class AppModule {}
