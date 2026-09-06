import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule'
import { ConfigModule } from '@nestjs/config';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [AdminModule, ScheduleModule.forRoot(), ConfigModule.forRoot({
    envFilePath: '../.env',
    isGlobal: true
  })],
  controllers: [],
  providers: [],
})

export class AppModule {}
