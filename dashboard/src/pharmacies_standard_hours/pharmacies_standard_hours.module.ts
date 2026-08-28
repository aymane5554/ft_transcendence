import { Module } from '@nestjs/common';
import { PharmaciesStandardHoursService } from './pharmacies_standard_hours.service';
import { PharmaciesStandardHoursController } from './pharmacies_standard_hours.controller';

@Module({
    controllers: [PharmaciesStandardHoursController],
    providers: [PharmaciesStandardHoursService]
})
export class PharmaciesStandardHoursModule {}
