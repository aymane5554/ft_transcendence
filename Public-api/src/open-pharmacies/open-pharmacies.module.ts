import { Module } from '@nestjs/common';
import { OpenPharmaciesService } from './open-pharmacies.service';
import { OpenPharmaciesController } from './open-pharmacies.controller';

@Module({
  providers: [OpenPharmaciesService],
  controllers: [OpenPharmaciesController]
})
export class OpenPharmaciesModule {}
