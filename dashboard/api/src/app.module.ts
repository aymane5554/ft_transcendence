import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { ProductsController } from './products/products.controller';
import { PharmaciesStandardHoursController } from './pharmacies_standard_hours/pharmacies_standard_hours.controller';
import { ListedProductsModule } from './listed_products/listed_products.module';
import { PharmaciesStandardHoursModule } from './pharmacies_standard_hours/pharmacies_standard_hours.module';
import { GuardsModule } from './guards/guards.module';

@Module({
    imports: [ConfigModule.forRoot({
        envFilePath: '../../.env',
    }), PrismaModule, ListedProductsModule, PharmaciesStandardHoursModule, GuardsModule],
})
export class AppModule {}
