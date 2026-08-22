import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { ListedProductsModule } from './listed_products/listed_products.module';
import { PharmaciesStandardHoursModule } from './pharmacies_standard_hours/pharmacies_standard_hours.module';
import { PharmaciesGuardModule } from './pharmacies_guard/pharmacies_guard.module';

@Module({
    imports: [ConfigModule.forRoot({
        envFilePath: '../../.env',
    }), PrismaModule, ListedProductsModule, PharmaciesStandardHoursModule, PharmaciesGuardModule],
})
export class AppModule {}
