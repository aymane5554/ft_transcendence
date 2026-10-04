import { Module } from '@nestjs/common';
import { OverviewService } from './overview.service';
import { OverviewController } from './overview.controller';

@Module({
  providers: [OverviewService],
  controllers: [OverviewController]
})
export class OverviewModule {}
