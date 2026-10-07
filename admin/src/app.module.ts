import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule'
import { ConfigModule } from '@nestjs/config';
import { AdminModule } from './admin/admin.module';
import { GpdrModule } from './gpdr/gpdr.module';

@Module({
  imports: [AdminModule, ScheduleModule.forRoot(), GpdrModule],
  controllers: [],
  providers: [],
})

export class AppModule {}
