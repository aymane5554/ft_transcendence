import { Module } from '@nestjs/common';
import { PharmaciesGuardController } from './pharmacies_guard.controller';
import { PharmaciesGuardService } from './pharmacies_guard.service';

@Module({
  controllers: [PharmaciesGuardController],
  providers: [PharmaciesGuardService]
})
export class PharmaciesGuardModule {}
