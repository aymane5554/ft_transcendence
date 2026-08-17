import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './authentication/auth.module';
import { MailService } from './mail/mail.service';
import { ScheduleModule } from '@nestjs/schedule'

@Module({
  imports: [AuthModule, ScheduleModule.forRoot()],
  //                                   needs to know about more
  controllers: [AppController],
  providers: [AppService, MailService],
})

export class AppModule {}
